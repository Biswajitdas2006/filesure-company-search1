import { FilterX, SlidersHorizontal } from 'lucide-react';
import type { ReactNode } from 'react';
import type { FilterOption, SearchFilters as SearchFiltersType } from '../types/company';
import { ALL_FILTER_VALUE } from '../utils/constants';

interface SearchFiltersProps {
  filters: SearchFiltersType;
  stateOptions: FilterOption[];
  statusOptions: FilterOption[];
  filtersActive: boolean;
  onStateChange: (state: string) => void;
  onStatusChange: (status: string) => void;
  onClearFilters: () => void;
  exportControls: ReactNode;
}

export function SearchFilters({
  filters,
  stateOptions,
  statusOptions,
  filtersActive,
  onStateChange,
  onStatusChange,
  onClearFilters,
  exportControls,
}: SearchFiltersProps) {
  return (
    <section
      aria-label="Search filters and export"
      className="rounded-xl border border-sage-border bg-white p-4 shadow-xs"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-slate-500 uppercase sm:mb-2.5 sm:mr-1">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filters</span>
          </div>

          <div className="min-w-0 flex-1 sm:min-w-[200px] sm:flex-none">
            <label
              htmlFor="state-filter"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              State
            </label>
            <select
              id="state-filter"
              value={filters.state}
              onChange={(e) => onStateChange(e.target.value)}
              className="w-full rounded-lg border border-sage-border-strong bg-white px-3 py-2 text-sm text-slate-900 transition-colors hover:border-sage-accent/60 focus:border-sage-accent focus:ring-2 focus:ring-[#cfe6d4] focus:outline-none"
            >
              <option value={ALL_FILTER_VALUE}>
                All States ({stateOptions.length})
              </option>
              {stateOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value} ({opt.count})
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0 flex-1 sm:min-w-[200px] sm:flex-none">
            <label
              htmlFor="status-filter"
              className="mb-1 block text-xs font-medium text-slate-600"
            >
              Company Status
            </label>
            <select
              id="status-filter"
              value={filters.status}
              onChange={(e) => onStatusChange(e.target.value)}
              className="w-full rounded-lg border border-sage-border-strong bg-white px-3 py-2 text-sm text-slate-900 transition-colors hover:border-sage-accent/60 focus:border-sage-accent focus:ring-2 focus:ring-[#cfe6d4] focus:outline-none"
            >
              <option value={ALL_FILTER_VALUE}>
                All Statuses ({statusOptions.length})
              </option>
              {statusOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.value} ({opt.count})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={onClearFilters}
            disabled={!filtersActive}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-sage-border px-3 py-2 text-sm font-medium text-navy-900 transition-colors hover:bg-sage-tint disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:bg-transparent"
          >
            <FilterX className="h-4 w-4" aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        </div>

        <div className="border-t border-slate-100 pt-3 lg:border-t-0 lg:pt-0">
          {exportControls}
        </div>
      </div>
    </section>
  );
}
