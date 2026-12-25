import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useState } from 'react';
import type { SearchFilters, SearchResultItem } from '../types/company';
import { ALL_FILTER_VALUE, RESULTS_PER_PAGE } from '../utils/constants';
import { CompanyCard } from './CompanyCard';

interface CompanyListProps {
  items: SearchResultItem[];
  totalMatching: number;
  totalDataset: number;
  query: string;
  hasSearchQuery: boolean;
  filters: SearchFilters;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onRemoveStateFilter: () => void;
  onRemoveStatusFilter: () => void;
}

function getPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);

  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export function CompanyList({
  items,
  totalMatching,
  totalDataset,
  query,
  hasSearchQuery,
  filters,
  currentPage,
  totalPages,
  onPageChange,
  onRemoveStateFilter,
  onRemoveStatusFilter,
}: CompanyListProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const rangeStart = (currentPage - 1) * RESULTS_PER_PAGE + 1;
  const rangeEnd = Math.min(currentPage * RESULTS_PER_PAGE, totalMatching);
  const hasStateChip = filters.state !== ALL_FILTER_VALUE;
  const hasStatusChip = filters.status !== ALL_FILTER_VALUE;

  const pageNumbers = getPageNumbers(currentPage, totalPages);

  return (
    <section aria-label="Search results" className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
          <p aria-live="polite" className="tabular-nums">
            Showing{' '}
            <span className="font-semibold text-navy-900">
              {rangeStart}–{rangeEnd}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-navy-900">
              {totalMatching.toLocaleString('en-IN')}
            </span>{' '}
            {totalMatching === 1 ? 'company' : 'companies'}
            {totalMatching !== totalDataset && (
              <span className="text-slate-400">
                {' '}
                (from {totalDataset.toLocaleString('en-IN')} total)
              </span>
            )}
          </p>

          {query && (
            <span className="text-xs text-slate-500">
              for <span className="font-medium text-slate-800">&ldquo;{query}&rdquo;</span>
            </span>
          )}
        </div>

        {(hasStateChip || hasStatusChip) && (
          <div className="flex flex-wrap items-center gap-1.5">
            {hasStateChip && (
              <button
                type="button"
                onClick={onRemoveStateFilter}
                aria-label={`Remove state filter ${filters.state}`}
                className="inline-flex items-center gap-1 rounded-full border border-sage-border-strong bg-sage-pill px-2.5 py-1 text-xs font-medium text-navy-900 transition-colors hover:bg-[#d3e6d6]"
              >
                <span>State: {filters.state}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
            {hasStatusChip && (
              <button
                type="button"
                onClick={onRemoveStatusFilter}
                aria-label={`Remove status filter ${filters.status}`}
                className="inline-flex items-center gap-1 rounded-full border border-sage-border-strong bg-sage-pill px-2.5 py-1 text-xs font-medium text-navy-900 transition-colors hover:bg-[#d3e6d6]"
              >
                <span>Status: {filters.status}</span>
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            )}
          </div>
        )}
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <CompanyCard
            key={item.company.id}
            item={item}
            query={hasSearchQuery ? query : ''}
            showMatchBadge={hasSearchQuery}
            isExpanded={expandedId === item.company.id}
            onToggleExpand={() =>
              setExpandedId((prev) =>
                prev === item.company.id ? null : item.company.id,
              )
            }
          />
        ))}
      </div>

      {totalPages > 1 && (
        <nav
          aria-label="Results pagination"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sage-border bg-white px-4 py-3 shadow-xs"
        >
          <button
            type="button"
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage <= 1}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-sage-border px-3 py-1.5 text-sm font-medium text-navy-900 transition-colors hover:bg-sage-tint disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <div className="flex flex-wrap items-center justify-center gap-1">
            {pageNumbers.map((page, index) =>
              page === 'ellipsis' ? (
                <span
                  key={`ellipsis-${index}`}
                  className="px-2 text-sm text-slate-400"
                  aria-hidden="true"
                >
                  …
                </span>
              ) : (
                <button
                  key={page}
                  type="button"
                  onClick={() => onPageChange(page)}
                  aria-current={page === currentPage ? 'page' : undefined}
                  aria-label={`Page ${page}`}
                  className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-sm font-medium tabular-nums transition-colors ${
                    page === currentPage
                      ? 'bg-navy-900 text-white'
                      : 'text-navy-900 hover:bg-sage-tint'
                  }`}
                >
                  {page}
                </button>
              ),
            )}
          </div>

          <button
            type="button"
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-sage-border px-3 py-1.5 text-sm font-medium text-navy-900 transition-colors hover:bg-sage-tint disabled:cursor-not-allowed disabled:opacity-45"
          >
            <span>Next</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </nav>
      )}
    </section>
  );
}
