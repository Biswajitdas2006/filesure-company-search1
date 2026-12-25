import { ArrowRight, BookOpen, Fingerprint, History, Search } from 'lucide-react';
import { SAMPLE_QUERIES } from '../utils/constants';

interface EmptyStateProps {
  totalCompanies: number;
  onSelectSample: (query: string) => void;
  onBrowseAll: () => void;
}

export function EmptyState({
  totalCompanies,
  onSelectSample,
  onBrowseAll,
}: EmptyStateProps) {
  return (
    <section
      aria-label="Search guidance"
      className="rounded-2xl border border-sage-border bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="mx-auto max-w-3xl text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-sage-pill text-sage-accent ring-1 ring-sage-border">
          <Search className="h-6 w-6" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-semibold tracking-tight text-navy-900">
          Start searching the company directory
        </h2>
        <p className="mt-2 text-sm text-slate-600 sm:text-base">
          Type a company name, previous legal name, or 21-character CIN above — or try one of these real records from the dataset.
        </p>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {SAMPLE_QUERIES.map((sample) => (
            <button
              key={sample.query}
              type="button"
              onClick={() => onSelectSample(sample.query)}
              className="group inline-flex min-h-9 items-center gap-2 rounded-full border border-sage-border bg-sage-tint px-3.5 py-1.5 text-left text-xs font-medium text-navy-900 transition-colors hover:border-sage-accent/60 hover:bg-sage-pill sm:text-sm"
            >
              <span className="truncate">{sample.label}</span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-normal text-[#466355] ring-1 ring-sage-border group-hover:text-sage-accent group-hover:ring-sage-border-strong">
                {sample.hint}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-6">
          <button
            type="button"
            onClick={onBrowseAll}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-sage-border-strong bg-white px-4 py-2 text-sm font-medium text-navy-900 transition-colors hover:bg-sage-tint"
          >
            <span>Browse all {totalCompanies.toLocaleString('en-IN')} companies</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-4 border-t border-slate-100 pt-6 sm:grid-cols-3">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-tint text-sage-accent ring-1 ring-sage-border/70">
            <Fingerprint className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-navy-900">Exact CIN lookup</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Pinpoints a single entity instantly even among duplicate company names. Spaces and casing are ignored.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-tint text-sage-accent ring-1 ring-sage-border/70">
            <History className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-navy-900">Previous name history</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Finds renamed companies and highlights the former name — including Pvt Ltd / Private Limited variations.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sage-tint text-sage-accent ring-1 ring-sage-border/70">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-sm font-semibold text-navy-900">Typo-tolerant ranking</h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
              Ranks exact CIN, exact name, former name, prefix, and substring hits ahead of fuzzy typo matches.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
