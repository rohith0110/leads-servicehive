import { clsx } from 'clsx';
import type { LeadSource, LeadStatus } from '@/types';

const statusStyles: Record<LeadStatus, string> = {
  New: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/10 dark:text-sky-300',
  Contacted:
    'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/10 dark:text-amber-300',
  Qualified:
    'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/10 dark:text-emerald-300',
  Lost: 'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/10 dark:text-rose-300',
};

const sourceStyles: Record<LeadSource, string> = {
  Website:
    'bg-slate-100 text-slate-700 ring-slate-600/20 dark:bg-slate-700/40 dark:text-slate-300',
  Instagram:
    'bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-600/20 dark:bg-fuchsia-500/10 dark:text-fuchsia-300',
  Referral:
    'bg-violet-50 text-violet-700 ring-violet-600/20 dark:bg-violet-500/10 dark:text-violet-300',
};

const base =
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset';

export function StatusBadge({ status }: { status: LeadStatus }): JSX.Element {
  return <span className={clsx(base, statusStyles[status])}>{status}</span>;
}

export function SourceBadge({ source }: { source: LeadSource }): JSX.Element {
  return <span className={clsx(base, sourceStyles[source])}>{source}</span>;
}

export function RoleBadge({ role }: { role: string }): JSX.Element {
  return (
    <span
      className={clsx(
        base,
        role === 'admin'
          ? 'bg-brand-50 text-brand-700 ring-brand-600/20 dark:bg-brand-500/10 dark:text-brand-300'
          : 'bg-slate-100 text-slate-600 ring-slate-500/20 dark:bg-slate-700/40 dark:text-slate-300',
      )}
    >
      {role === 'admin' ? 'Admin' : 'Sales'}
    </span>
  );
}
