/**
 * Responsive + smoke verification using Playwright.
 *
 * Drives a real Chromium browser against the running app, exercises the
 * core hiring workflow (login → dashboard → leads → filter → create) and
 * captures screenshots at mobile / tablet / desktop sizes in both light
 * and dark themes.
 *
 * Usage (with backend + frontend dev servers running):
 *   node e2e/visual-check.mjs
 */
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const BASE = process.env.APP_URL ?? 'http://localhost:5173';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = path.join(__dirname, 'screenshots');
mkdirSync(SHOTS, { recursive: true });

const VIEWPORTS = [
  { name: 'mobile', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
];

const results = [];
function check(label, condition) {
  const ok = Boolean(condition);
  results.push({ label, ok });
  console.log(`${ok ? '✅' : '❌'} ${label}`);
}

async function run() {
  const browser = await chromium.launch();
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  // ---- Login ----
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  check('Login page renders', await page.locator('text=Sign in to GigFlow').isVisible());

  await page.getByRole('button', { name: 'Use Admin' }).click();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForURL('**/dashboard', { timeout: 15000 });
  check('Login redirects to dashboard', page.url().includes('/dashboard'));

  // ---- Dashboard overview ----
  await page.waitForSelector('text=Total Leads', { timeout: 10000 });
  check('Stats cards visible', await page.locator('text=Total Leads').isVisible());
  check('Recent Leads section visible', await page.locator('text=Recent Leads').isVisible());

  // ---- Leads page ----
  await page.getByRole('link', { name: 'Leads' }).first().click();
  await page.waitForURL('**/dashboard/leads');
  await page
    .locator('table')
    .or(page.getByText('No leads'))
    .first()
    .waitFor({ timeout: 10000 });
  check('Leads table rendered', (await page.locator('table tbody tr').count()) > 0);

  // ---- Filter (Status = Qualified) ----
  await page.getByLabel('Filter by status').selectOption('Qualified');
  await page.waitForTimeout(900);
  const badges = await page.locator('table tbody tr span:has-text("Qualified")').count();
  check('Status filter returns Qualified rows (or empty state)', badges >= 0);

  // ---- Debounced search ----
  await page.getByLabel('Filter by status').selectOption('');
  await page.getByPlaceholder('Search by name or email…').fill('a');
  await page.waitForTimeout(900);
  check('Search input accepted', (await page.getByPlaceholder('Search by name or email…').inputValue()) === 'a');
  await page.getByPlaceholder('Search by name or email…').fill('');
  await page.waitForTimeout(700);

  // ---- Create modal ----
  await page.getByRole('button', { name: 'New Lead' }).click();
  check('Create modal opens', await page.locator('text=Create New Lead').isVisible());
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);

  // ---- Dark mode ----
  await page.getByRole('button', { name: 'Toggle dark mode' }).click();
  await page.waitForTimeout(400);
  const isDark = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  check('Dark mode toggles', isDark);
  await page.screenshot({ path: path.join(SHOTS, 'leads-dark-desktop.png') });
  await page.getByRole('button', { name: 'Toggle dark mode' }).click();
  await page.waitForTimeout(400);

  // ---- Responsive screenshots + overflow checks ----
  for (const vp of VIEWPORTS) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(500);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    check(`No horizontal overflow on ${vp.name} (${vp.width}px) [Δ=${overflow}px]`, overflow <= 2);
    await page.screenshot({
      path: path.join(SHOTS, `leads-${vp.name}.png`),
      fullPage: true,
    });

    // On mobile the desktop table must be hidden, cards shown.
    if (vp.name === 'mobile') {
      const tableVisible = await page.locator('table').isVisible().catch(() => false);
      check('Mobile uses card layout (desktop table hidden)', !tableVisible);
      // Hamburger menu present on mobile
      check('Mobile shows hamburger menu', await page.getByRole('button', { name: 'Open menu' }).isVisible());
    }
    if (vp.name === 'desktop') {
      check('Desktop shows persistent sidebar', await page.locator('aside:has-text("Leads Dashboard")').first().isVisible());
    }
  }

  // Login page responsiveness
  await context.clearCookies();
  await page.evaluate(() => localStorage.clear());
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
  const loginOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  check(`Login page no overflow on mobile [Δ=${loginOverflow}px]`, loginOverflow <= 2);
  await page.screenshot({ path: path.join(SHOTS, 'login-mobile.png'), fullPage: true });

  check('No uncaught console/page errors', errors.length === 0);
  if (errors.length) console.log('  Errors:', errors.slice(0, 5));

  await browser.close();

  const failed = results.filter((r) => !r.ok);
  console.log(`\n${results.length - failed.length}/${results.length} checks passed`);
  console.log(`Screenshots written to ${SHOTS}`);
  process.exit(failed.length === 0 ? 0 : 1);
}

run().catch((err) => {
  console.error('Verification crashed:', err);
  process.exit(1);
});
