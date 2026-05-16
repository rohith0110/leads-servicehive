import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Mail, Pencil, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { leadsApi } from '@/api/leads.api';
import { useAuth } from '@/hooks/useAuth';
import { getApiErrorMessage, getApiFieldErrors } from '@/lib/axios';
import { SourceBadge, StatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Spinner, ErrorState } from '@/components/ui/States';
import { LeadFormModal } from '@/components/leads/LeadFormModal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { UserRole, type Lead, type LeadFormValues } from '@/types';

function InfoRow({
  icon: Icon,
  label,
  children,
}: {
  icon: typeof User;
  label: string;
  children: React.ReactNode;
}): JSX.Element {
  return (
    <div className="flex items-start gap-3 py-3.5">
      <div className="mt-0.5 rounded-lg bg-slate-100 p-2 text-slate-500 dark:bg-slate-800">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
        <div className="mt-0.5 text-sm text-slate-900 dark:text-slate-100">{children}</div>
      </div>
    </div>
  );
}

export function LeadDetailPage(): JSX.Element {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const canDelete = user?.role === UserRole.ADMIN;

  const [lead, setLead] = useState<Lead | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<Record<string, string[]> | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const load = async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      setLead(await leadsApi.getOne(id));
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleUpdate = async (values: LeadFormValues): Promise<void> => {
    setIsSubmitting(true);
    setFormErrors(null);
    try {
      const updated = await leadsApi.update(id, values);
      setLead(updated);
      setModalOpen(false);
      toast.success('Lead updated');
    } catch (err) {
      setFormErrors(getApiFieldErrors(err));
      toast.error(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (): Promise<void> => {
    setIsDeleting(true);
    try {
      await leadsApi.remove(id);
      toast.success('Lead deleted');
      navigate('/dashboard/leads', { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      <Link
        to="/dashboard/leads"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-brand-600 dark:text-slate-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to leads
      </Link>

      {isLoading ? (
        <div className="card">
          <Spinner label="Loading lead…" />
        </div>
      ) : error || !lead ? (
        <div className="card">
          <ErrorState message={error ?? 'Lead not found'} onRetry={load} />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="flex flex-col gap-4 border-b border-slate-200 p-5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xl font-bold text-white">
                {lead.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="truncate text-xl font-bold text-slate-900 dark:text-white">
                  {lead.name}
                </h2>
                <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                  {lead.email}
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setModalOpen(true)}>
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
              {canDelete && (
                <Button variant="danger" onClick={() => setConfirmDelete(true)}>
                  Delete
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y divide-slate-100 p-5 dark:divide-slate-800 sm:grid-cols-2 sm:gap-x-8 sm:divide-y-0 sm:p-6">
            <InfoRow icon={User} label="Status">
              <StatusBadge status={lead.status} />
            </InfoRow>
            <InfoRow icon={Mail} label="Source">
              <SourceBadge source={lead.source} />
            </InfoRow>
            <InfoRow icon={Calendar} label="Created At">
              {new Date(lead.createdAt).toLocaleString()}
            </InfoRow>
            <InfoRow icon={Calendar} label="Last Updated">
              {new Date(lead.updatedAt).toLocaleString()}
            </InfoRow>
            <div className="sm:col-span-2">
              <InfoRow icon={Pencil} label="Notes">
                {lead.notes ? (
                  <p className="whitespace-pre-wrap">{lead.notes}</p>
                ) : (
                  <span className="text-slate-400">No notes added.</span>
                )}
              </InfoRow>
            </div>
          </div>
        </div>
      )}

      {lead && (
        <LeadFormModal
          isOpen={modalOpen}
          initialLead={lead}
          isSubmitting={isSubmitting}
          serverErrors={formErrors}
          onClose={() => setModalOpen(false)}
          onSubmit={handleUpdate}
        />
      )}

      <ConfirmDialog
        isOpen={confirmDelete}
        title="Delete lead"
        message={`Are you sure you want to delete "${lead?.name}"? This cannot be undone.`}
        confirmLabel="Delete"
        isLoading={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  );
}
