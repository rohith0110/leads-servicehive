import { useCallback, useEffect, useMemo, useState } from 'react';
import { Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { leadsApi } from '@/api/leads.api';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import { getApiErrorMessage, getApiFieldErrors } from '@/lib/axios';
import { LeadFilters } from '@/components/leads/LeadFilters';
import { LeadTable } from '@/components/leads/LeadTable';
import { LeadTableSkeleton } from '@/components/leads/LeadTableSkeleton';
import { LeadFormModal } from '@/components/leads/LeadFormModal';
import { Pagination } from '@/components/leads/Pagination';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorState } from '@/components/ui/States';
import {
  UserRole,
  type Lead,
  type LeadFormValues,
  type PaginationMeta,
  type SortOrder,
} from '@/types';

const PAGE_SIZE = 10;

export function LeadsPage(): JSX.Element {
  const { user } = useAuth();
  const canDelete = user?.role === UserRole.ADMIN;

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 450);
  const [status, setStatus] = useState('');
  const [source, setSource] = useState('');
  const [sort, setSort] = useState<SortOrder>('latest');
  const [page, setPage] = useState(1);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isExporting, setIsExporting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Lead | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string[]> | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Lead | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filters = useMemo(
    () => ({
      page,
      limit: PAGE_SIZE,
      search: debouncedSearch || undefined,
      status: (status || undefined) as Lead['status'] | undefined,
      source: (source || undefined) as Lead['source'] | undefined,
      sort,
    }),
    [page, debouncedSearch, status, source, sort],
  );

  const fetchLeads = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await leadsApi.list(filters);
      setLeads(result.items);
      setMeta(result.meta);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    void fetchLeads();
  }, [fetchLeads]);

  // Any filter change resets to the first page.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, source, sort]);

  const openCreate = (): void => {
    setEditing(null);
    setFormErrors(null);
    setModalOpen(true);
  };

  const openEdit = (lead: Lead): void => {
    setEditing(lead);
    setFormErrors(null);
    setModalOpen(true);
  };

  const handleSubmit = async (values: LeadFormValues): Promise<void> => {
    setIsSubmitting(true);
    setFormErrors(null);
    try {
      if (editing) {
        await leadsApi.update(editing.id, values);
        toast.success('Lead updated');
      } else {
        await leadsApi.create(values);
        toast.success('Lead created');
      }
      setModalOpen(false);
      await fetchLeads();
    } catch (err) {
      setFormErrors(getApiFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (): Promise<void> => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await leadsApi.remove(deleteTarget.id);
      toast.success('Lead deleted');
      setDeleteTarget(null);
      // Step back a page if we just removed the last item on it.
      if (leads.length === 1 && page > 1) setPage((p) => p - 1);
      else await fetchLeads();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsDeleting(false);
    }
  };

  const handleExport = async (): Promise<void> => {
    setIsExporting(true);
    try {
      const blob = await leadsApi.exportCsv({ search: filters.search, status: filters.status, source: filters.source, sort });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('CSV exported');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsExporting(false);
    }
  };

  const hasActiveFilters = Boolean(debouncedSearch || status || source);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">Leads</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {canDelete
            ? 'You have full access to every lead in the workspace.'
            : 'You are viewing the leads you own.'}
        </p>
      </div>

      <LeadFilters
        search={searchInput}
        status={status}
        source={source}
        sort={sort}
        isExporting={isExporting}
        onSearchChange={setSearchInput}
        onStatusChange={setStatus}
        onSourceChange={setSource}
        onSortChange={setSort}
        onCreate={openCreate}
        onExport={handleExport}
      />

      <div className="card overflow-hidden">
        {isLoading ? (
          <LeadTableSkeleton />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchLeads} />
        ) : leads.length === 0 ? (
          <EmptyState
            icon={<Users className="h-7 w-7" />}
            title={hasActiveFilters ? 'No leads match your filters' : 'No leads yet'}
            description={
              hasActiveFilters
                ? 'Try adjusting or clearing your search and filters.'
                : 'Get started by creating your first lead.'
            }
            action={
              hasActiveFilters ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchInput('');
                    setStatus('');
                    setSource('');
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Button onClick={openCreate}>Create lead</Button>
              )
            }
          />
        ) : (
          <>
            <LeadTable
              leads={leads}
              canDelete={canDelete}
              onEdit={openEdit}
              onDelete={setDeleteTarget}
            />
            {meta && <Pagination meta={meta} onPageChange={setPage} />}
          </>
        )}
      </div>

      <LeadFormModal
        isOpen={modalOpen}
        initialLead={editing}
        isSubmitting={isSubmitting}
        serverErrors={formErrors}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete lead"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
