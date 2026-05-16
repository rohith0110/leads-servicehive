import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Lead } from '../models/Lead.js';
import { LeadSource, LeadStatus, UserRole } from '../types/index.js';
import { logger } from './logger.js';

const FIRST = ['Rahul', 'Priya', 'Aarav', 'Sneha', 'Vikram', 'Ananya', 'Karan', 'Isha', 'Rohan', 'Meera', 'Arjun', 'Diya', 'Kabir', 'Nisha', 'Dev'];
const LAST = ['Sharma', 'Verma', 'Patel', 'Reddy', 'Nair', 'Gupta', 'Iyer', 'Khan', 'Bose', 'Mehta'];
const STATUSES = Object.values(LeadStatus);
const SOURCES = Object.values(LeadSource);
const NOTES = ['', 'Follow up next week', 'Interested in enterprise plan', 'Requested a demo', 'Budget approved'];

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)] as T;
}

/**
 * (Re)seeds Admin + Sales users and a batch of demo leads.
 * Idempotent-ish: wipes the two collections before inserting.
 */
export async function seedDatabase(): Promise<void> {
  await Promise.all([User.deleteMany({}), Lead.deleteMany({})]);

  const admin = await User.create({
    name: 'Admin User',
    email: env.SEED_ADMIN_EMAIL,
    password: env.SEED_ADMIN_PASSWORD,
    role: UserRole.ADMIN,
  });

  const sales = await User.create({
    name: 'Sales User',
    email: env.SEED_SALES_EMAIL,
    password: env.SEED_SALES_PASSWORD,
    role: UserRole.SALES,
  });

  const owners = [admin.id as string, sales.id as string];
  const leads = Array.from({ length: 48 }, (_, i) => {
    const first = pick(FIRST);
    const last = pick(LAST);
    const created = new Date(Date.now() - Math.floor(Math.random() * 60) * 86_400_000);
    return {
      name: `${first} ${last}`,
      email: `${first}.${last}${i}`.toLowerCase() + '@example.com',
      status: pick(STATUSES),
      source: pick(SOURCES),
      notes: pick(NOTES),
      owner: pick(owners),
      createdAt: created,
      updatedAt: created,
    };
  });

  await Lead.insertMany(leads);

  logger.info('Database seeded:');
  logger.info(`  Admin -> ${env.SEED_ADMIN_EMAIL} / ${env.SEED_ADMIN_PASSWORD}`);
  logger.info(`  Sales -> ${env.SEED_SALES_EMAIL} / ${env.SEED_SALES_PASSWORD}`);
  logger.info(`  Leads -> ${leads.length} records`);
}

/** Seeds only when the users collection is empty (used on memory-DB boot). */
export async function seedIfEmpty(): Promise<void> {
  const count = await User.estimatedDocumentCount();
  if (count === 0) {
    logger.info('No users found — seeding demo data...');
    await seedDatabase();
  }
}
