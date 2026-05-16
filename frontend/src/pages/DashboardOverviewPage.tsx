import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { leadsApi } from '@/api/leads.api';
import { getApiErrorMessage } from '@/lib/axios';
import { StatsCards, type LeadStats } from '@/components/leads/StatsCards';
import { LeadTable } from '@/components/leads/LeadTable';
import { LeadTableSkeleton } from '@/components/leads/LeadTableSkeleton';
import { EmptyState, ErrorState } from '@/components/ui/States';
import { Button } from '@/components/ui/Button';
import { LeadStatus, type Lead } from '@/types';

export function DashboardOverviewPage(): JSX.Element {
  const [stats, setStats] = useState<LeadStats | null>(null);
  const [recent, setRecent] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const base = { page: 1, limit: 5, sort: 'latest' as const };
      const statuses = Object.values(LeadStatus);
      const [latest, ...byStatusResults] = await Promise.all([
        leadsApi.list(base),
        ...statuses.map((s) => leadsApi.list({ ...base, limit: 1, status: s })),
      ]);

      const byStatus = statuses.reduce<Record<LeadStatus, number>>(
        (acc, s, i) => {
          acc[s] = byStatusResults[i].meta.total;
          return acc;
        },
        { New: 0, Contacted: 0, Qualified: 0, Lost: 0 },
      );

      setStats({ total: latest.meta.total, byStatus });
      setRecent(latest.items);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
          Dashboard
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          A quick snapshot of your leads pipeline.
        </p>
      </div>

      {error ? (
        <div className="card">
          <ErrorState message={error} onRetry={load} />
        </div>
      ) : (
        <>
          <StatsCards stats={stats} isLoading={isLoading} />

          <div className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
              <h3 className="font-semibold text-slate-900 dark:text-white">Recent Leads</h3>
              <Link to="/dashboard/leads">
                <Button variant="ghost" size="sm">
                  View all
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
            {isLoading ? (
              <LeadTableSkeleton />
            ) : recent.length === 0 ? (
              <EmptyState
                title="No leads yet"
                description="Create your first lead to see it here."
                action={
                  <Link to="/dashboard/leads">
                    <Button>Go to Leads</Button>
                  </Link>
                }
              />
            ) : (
              <LeadTable leads={recent} />
            )}
          </div>
        </>
      )}
    </div>
  );
}
