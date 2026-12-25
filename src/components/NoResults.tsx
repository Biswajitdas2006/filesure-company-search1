import { FilterX, RotateCcw, SearchX } from 'lucide-react';
import type { SearchFilters } from '../types/company';
import { ALL_FILTER_VALUE } from '../utils/constants';

interface NoResultsProps {
  query: string;
  isInvalidQuery: boolean;
  filtersActive: boolean;
  filters: SearchFilters;
  rawResultCount: number;
  onClearFilters: () => void;
  onClearAll: () => void;
}

export function NoResults({
  query,
  isInvalidQuery,
  filtersActive,
  filters,
  rawResultCount,
  onClearFilters,
  onClearAll,
}: NoResultsProps) {
  const filteredOut = !isInvalidQuery && filtersActive && rawResultCount > 0;
  const activeFilterSummary: string[] = [];
  if (filters.state !== ALL_FILTER_VALUE) {
    activeFilterSummary.push(`State: ${filters.state}`);
  }
  if (filters.status !== ALL_FILTER_VALUE) {
    activeFilterSummary.push(`Status: ${filters.status}`);
  }

  return (
    <section
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-sage-border bg-white px-6 py-10 text-center shadow-xs sm:px-10"
    >
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-sage-tint text-sage-accent ring-1 ring-sage-border">
        <SearchX className="h-6 w-6" aria-hidden="true" />
      </div>

      <h2 className="text-lg font-semibold text-navy-900 sm:text-xl">
        {isInvalidQuery
          ? 'Enter a valid company name or CIN'
          : filteredOut
            ? 'No companies match the selected filters'
            : 'No matching companies found'}
      </h2>

      {isInvalidQuery ? (
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
          Your search input{' '}
          <span className="break-all font-medium text-slate-900">
            &ldquo;{query}&rdquo;
          </span>{' '}
          does not contain any letters or numbers. Try searching with a company name, previous name, or 21-character CIN.
        </p>
      ) : filteredOut ? (
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
          <span className="font-semibold text-slate-900">{rawResultCount}</span>{' '}
          {rawResultCount === 1 ? 'company matched' : 'companies matched'}
          {query ? (
            <>
              {' '}
              <span className="break-words font-medium text-slate-900">
                &ldquo;{query}&rdquo;
              </span>
            </>
          ) : (
            ' your search'
          )}
          , but none matched your active filters ({activeFilterSummary.join(', ')}).
        </p>
      ) : (
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-600">
          We couldn&apos;t find any company matching{' '}
          <span className="break-words font-medium text-slate-900">
            &ldquo;{query}&rdquo;
          </span>
          {filtersActive && activeFilterSummary.length > 0
            ? ` with ${activeFilterSummary.join(', ')}.`
            : ' in the 600-company dataset.'}
        </p>
      )}

      {!isInvalidQuery && (
        <div className="mx-auto mt-5 max-w-md rounded-xl border border-sage-border bg-sage-tint px-4 py-3 text-left text-xs text-[#3b5749]">
          <p className="font-semibold text-slate-700">Suggestions to try:</p>
          <ul className="mt-1.5 list-disc space-y-1 pl-4">
            <li>Check for spelling errors or try a shorter keyword.</li>
            <li>Search using a 21-character CIN (for example, <span className="font-mono">U91543WB1991PTC100411</span>).</li>
            <li>Try searching by a previous company name (old name).</li>
            {filtersActive && <li>Clear your State or Company Status filters to broaden results.</li>}
          </ul>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {filtersActive && (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-sage-border-strong bg-sage-pill px-4 py-2 text-sm font-medium text-navy-900 transition-colors hover:bg-[#d3e6d6]"
          >
            <FilterX className="h-4 w-4" aria-hidden="true" />
            <span>Clear filters</span>
          </button>
        )}
        <button
          type="button"
          onClick={onClearAll}
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-navy-800"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Reset search</span>
        </button>
      </div>
    </section>
  );
}
