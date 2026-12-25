import { AlertCircle, Loader2, Search, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import type { QueryValidationResult } from '../types/company';
import { MAX_QUERY_LENGTH } from '../utils/constants';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  isSearching: boolean;
  validation: QueryValidationResult;
}

export function SearchBar({
  value,
  onChange,
  onClear,
  isSearching,
  validation,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const isEditable =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (isEditable) return;

      event.preventDefault();
      inputRef.current?.focus();
    }

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const hasWarning = Boolean(validation.warningMessage);
  const warningId = 'search-query-warning';
  const hintId = 'search-query-hint';

  return (
    <div className="w-full">
      <label htmlFor="company-search-input" className="sr-only">
        Search companies by name, previous name, or CIN
      </label>

      <div className="relative flex items-center">
        <span className="pointer-events-none absolute left-4 flex items-center text-slate-400">
          {isSearching ? (
            <Loader2
              className="h-5 w-5 animate-spin text-sage-accent"
              aria-hidden="true"
            />
          ) : (
            <Search className="h-5 w-5" aria-hidden="true" />
          )}
        </span>

        <input
          ref={inputRef}
          id="company-search-input"
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && value) {
              e.preventDefault();
              onClear();
            }
          }}
          placeholder="Search by name, old name, or company number (CIN)…"
          autoComplete="off"
          spellCheck={false}
          aria-invalid={validation.isInvalid}
          aria-describedby={hasWarning ? warningId : hintId}
          className={`w-full rounded-xl border bg-white py-3.5 pl-12 pr-24 text-base text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 focus:outline-none sm:py-4 sm:text-lg ${
            validation.isInvalid
              ? 'border-rose-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-100'
              : validation.isTooLong
                ? 'border-amber-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-100'
                : 'border-sage-border-strong focus:border-sage-accent focus:ring-4 focus:ring-[#cfe6d4]'
          } [&::-webkit-search-cancel-button]:hidden`}
        />

        <div className="absolute right-3 flex items-center gap-2">
          {value ? (
            <button
              type="button"
              onClick={() => {
                onClear();
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4.5 w-4.5" aria-hidden="true" />
            </button>
          ) : (
            <kbd
              className="hidden rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-medium text-slate-500 sm:inline-block"
              title="Press / to focus search"
            >
              /
            </kbd>
          )}
        </div>
      </div>

      {hasWarning ? (
        <div
          id={warningId}
          role="status"
          aria-live="polite"
          className={`mt-2 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs sm:text-sm ${
            validation.isInvalid
              ? 'border-rose-200 bg-rose-50 text-rose-800'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{validation.warningMessage}</span>
        </div>
      ) : (
        <p
          id={hintId}
          className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[#3f5d4d]"
        >
          <span>
            Supports current names, previous names, exact/partial CINs, abbreviations (e.g., Pvt Ltd), and minor typos.
          </span>
          {value.length > MAX_QUERY_LENGTH - 30 && (
            <span className="tabular-nums text-navy-900">
              {value.length}/{MAX_QUERY_LENGTH} chars
            </span>
          )}
        </p>
      )}
    </div>
  );
}
