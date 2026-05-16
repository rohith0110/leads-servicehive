import { Eye, Pencil, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SourceBadge, StatusBadge } from '@/components/ui/Badge';
import type { Lead } from '@/types';

interface LeadTableProps {
  leads: Lead[];
  canDelete?: boolean;
  /** When omitted, edit/delete controls are hidden (read-only view). */
  onEdit?: (lead: Lead) => void;
  onDelete?: (lead: Lead) => void;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function RowActions({
  lead,
  canDelete,
  onEdit,
  onDelete,
}: {
  lead: Lead;
  canDelete?: boolean;
  onEdit?: (l: Lead) => void;
  onDelete?: (l: Lead) => void;
}): JSX.Element {
  return (
    <div className="flex items-center gap-1">
      <Link
        to={`/dashboard/leads/${lead.id}`}
        aria-label={`View ${lead.name}`}
        className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-brand-600 dark:hover:bg-slate-800"
      >
        <Eye className="h-4 w-4" />
      </Link>
      {onEdit && (
        <button
          onClick={() => onEdit(lead)}
          aria-label={`Edit ${lead.name}`}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-amber-600 dark:hover:bg-slate-800"
        >
          <Pencil className="h-4 w-4" />
        </button>
      )}
      {canDelete && onDelete && (
        <button
          onClick={() => onDelete(lead)}
          aria-label={`Delete ${lead.name}`}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export function LeadTable({ leads, canDelete, onEdit, onDelete }: LeadTableProps): JSX.Element {
  return (
    <>
      {/* Desktop / tablet table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
            <tr>
              <th className="px-5 py-3 font-semibold">Name</th>
              <th className="px-5 py-3 font-semibold">Email</th>
              <th className="px-5 py-3 font-semibold">Status</th>
              <th className="px-5 py-3 font-semibold">Source</th>
              <th className="px-5 py-3 font-semibold">Created</th>
              <th className="px-5 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {leads.map((lead) => (
              <tr
                key={lead.id}
                className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50"
              >
                <td className="px-5 py-3.5 font-medium text-slate-900 dark:text-white">
                  {lead.name}
                </td>
                <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{lead.email}</td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={lead.status} />
                </td>
                <td className="px-5 py-3.5">
                  <SourceBadge source={lead.source} />
                </td>
                <td className="px-5 py-3.5 text-slate-500 dark:text-slate-400">
                  {formatDate(lead.createdAt)}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex justify-end">
                    <RowActions
                      lead={lead}
                      canDelete={canDelete}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile stacked cards */}
      <div className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
        {leads.map((lead) => (
          <div key={lead.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-slate-900 dark:text-white">
                  {lead.name}
                </p>
                <p className="truncate text-sm text-slate-500 dark:text-slate-400">
                  {lead.email}
                </p>
              </div>
              <RowActions
                lead={lead}
                canDelete={canDelete}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <StatusBadge status={lead.status} />
              <SourceBadge source={lead.source} />
              <span className="ml-auto text-xs text-slate-400">
                {formatDate(lead.createdAt)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
