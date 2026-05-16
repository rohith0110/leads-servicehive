import { Download, Plus, Search } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { LeadSource, LeadStatus, type SortOrder } from '@/types';

interface LeadFiltersProps {
  search: string;
  status: string;
  source: string;
  sort: SortOrder;
  isExporting: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSourceChange: (value: string) => void;
  onSortChange: (value: SortOrder) => void;
  onCreate: () => void;
  onExport: () => void;
}

const statusOptions = Object.values(LeadStatus).map((s) => ({ value: s, label: s }));
const sourceOptions = Object.values(LeadSource).map((s) => ({ value: s, label: s }));
const sortOptions = [
  { value: 'latest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
];

export function LeadFilters({
  search,
  status,
  source,
  sort,
  isExporting,
  onSearchChange,
  onStatusChange,
  onSourceChange,
  onSortChange,
  onCreate,
  onExport,
}: LeadFiltersProps): JSX.Element {
  return (
    <div className="card p-4 sm:p-5">
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search by name or email…"
              aria-label="Search leads"
              className="input-base pl-9"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={onExport}
              isLoading={isExporting}
              className="flex-1 sm:flex-none"
            >
              <Download className="h-4 w-4" />
              <span className="hidden xs:inline">Export</span> CSV
            </Button>
            <Button onClick={onCreate} className="flex-1 sm:flex-none">
              <Plus className="h-4 w-4" />
              <span className="whitespace-nowrap">New Lead</span>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Select
            aria-label="Filter by status"
            value={status}
            placeholder="All statuses"
            options={statusOptions}
            onChange={(e) => onStatusChange(e.target.value)}
          />
          <Select
            aria-label="Filter by source"
            value={source}
            placeholder="All sources"
            options={sourceOptions}
            onChange={(e) => onSourceChange(e.target.value)}
          />
          <Select
            aria-label="Sort order"
            value={sort}
            options={sortOptions}
            onChange={(e) => onSortChange(e.target.value as SortOrder)}
            className="col-span-2 sm:col-span-1"
          />
        </div>
      </div>
    </div>
  );
}
