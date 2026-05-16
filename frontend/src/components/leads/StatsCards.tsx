import { CheckCircle2, PhoneCall, Sparkles, XCircle } from 'lucide-react';
import { clsx } from 'clsx';
import type { LeadStatus } from '@/types';

export interface LeadStats {
  total: number;
  byStatus: Record<LeadStatus, number>;
}

const cards: {
  key: LeadStatus;
  label: string;
  icon: typeof Sparkles;
  accent: string;
}[] = [
  { key: 'New', label: 'New Leads', icon: Sparkles, accent: 'text-sky-600 bg-sky-50 dark:bg-sky-500/10' },
  { key: 'Contacted', label: 'Contacted', icon: PhoneCall, accent: 'text-amber-600 bg-amber-50 dark:bg-amber-500/10' },
  { key: 'Qualified', label: 'Qualified', icon: CheckCircle2, accent: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10' },
  { key: 'Lost', label: 'Lost', icon: XCircle, accent: 'text-rose-600 bg-rose-50 dark:bg-rose-500/10' },
];

export function StatsCards({
  stats,
  isLoading,
}: {
  stats: LeadStats | null;
  isLoading: boolean;
}): JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <div className="card col-span-2 flex items-center justify-between p-5 xl:col-span-1">
        <div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Leads</p>
          {isLoading ? (
            <div className="mt-2 h-8 w-16 skeleton" />
          ) : (
            <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
              {stats?.total ?? 0}
            </p>
          )}
        </div>
        <div className="rounded-xl bg-brand-50 p-3 text-brand-600 dark:bg-brand-500/10">
          <Sparkles className="h-6 w-6" />
        </div>
      </div>

      {cards.map(({ key, label, icon: Icon, accent }) => (
        <div key={key} className="card flex items-center justify-between p-5">
          <div>
            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{label}</p>
            {isLoading ? (
              <div className="mt-2 h-8 w-12 skeleton" />
            ) : (
              <p className="mt-1 text-3xl font-bold text-slate-900 dark:text-white">
                {stats?.byStatus[key] ?? 0}
              </p>
            )}
          </div>
          <div className={clsx('rounded-xl p-3', accent)}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      ))}
    </div>
  );
}
