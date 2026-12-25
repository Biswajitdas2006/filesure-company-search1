import {
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  History,
  IndianRupee,
  MapPin,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { SearchResultItem } from '../types/company';
import {
  DEFAULT_STATUS_BADGE_STYLE,
  MATCH_TYPE_LABELS,
  STATUS_BADGE_STYLES,
} from '../utils/constants';
import {
  formatDate,
  formatInrCompact,
  formatInrExact,
} from '../utils/formatters';
import { CompanyDetails } from './CompanyDetails';
import { HighlightedText } from './HighlightedText';

interface CompanyCardProps {
  item: SearchResultItem;
  query: string;
  showMatchBadge: boolean;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

export function CompanyCard({
  item,
  query,
  showMatchBadge,
  isExpanded,
  onToggleExpand,
}: CompanyCardProps) {
  const { company, matchType, matchedField } = item;
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopyCin() {
    try {
      await navigator.clipboard.writeText(company.cin);
      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API may be unavailable in restricted contexts; ignore silently.
    }
  }

  const statusStyle =
    STATUS_BADGE_STYLES[company.status] ?? DEFAULT_STATUS_BADGE_STYLE;
  const isPreviousNameMatch = matchedField === 'previousName';
  const detailsId = `company-details-${company.id}`;

  return (
    <article className="overflow-hidden rounded-xl border border-sage-border bg-white shadow-xs transition-colors hover:border-sage-border-strong">
      <div className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="break-words text-base font-semibold leading-snug text-navy-900 sm:text-lg">
                {query && matchedField === 'name' ? (
                  <HighlightedText text={company.name} query={query} />
                ) : (
                  company.name
                )}
              </h3>
            </div>

            {company.previousNames.length > 0 && (
              <div
                className={`mt-2 inline-flex max-w-full flex-wrap items-center gap-1.5 rounded-md px-2.5 py-1 text-xs ${
                  isPreviousNameMatch
                    ? 'border border-sage-border-strong bg-sage-pill text-navy-900'
                    : 'bg-sage-tint text-[#466355]'
                }`}
              >
                <History className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="font-medium">Formerly:</span>
                <span className="break-words">
                  {query && isPreviousNameMatch ? (
                    <HighlightedText
                      text={company.previousNames.join(', ')}
                      query={query}
                      highlightClassName="rounded-xs bg-sage-mark px-0.5 font-semibold text-navy-950"
                    />
                  ) : (
                    company.previousNames.join(', ')
                  )}
                </span>
              </div>
            )}
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
            {showMatchBadge && (
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
                {MATCH_TYPE_LABELS[matchType]}
              </span>
            )}
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusStyle.bg} ${statusStyle.text} ${statusStyle.border}`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${statusStyle.dot}`}
                aria-hidden="true"
              />
              {company.status}
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-600 sm:text-sm">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-medium text-slate-400">CIN</span>
              <span className="break-all font-mono text-xs font-medium text-slate-900 sm:text-[13px]">
                {query && matchedField === 'cin' && matchType !== 'cin_fuzzy' ? (
                  <HighlightedText
                    text={company.cin}
                    query={query.replace(/\s+/g, '')}
                  />
                ) : (
                  company.cin
                )}
              </span>
              <button
                type="button"
                onClick={handleCopyCin}
                aria-label={`Copy CIN ${company.cin}`}
                title={copied ? 'Copied!' : 'Copy CIN'}
                className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span>{company.state}</span>
            </div>

            <div className="flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span>{formatDate(company.incorporated)}</span>
            </div>

            <div
              className="flex items-center gap-1 tabular-nums"
              title={`Paid-up capital: ${formatInrExact(company.paidUpCapitalInr)}`}
            >
              <IndianRupee className="h-3.5 w-3.5 shrink-0 text-slate-400" aria-hidden="true" />
              <span>{formatInrCompact(company.paidUpCapitalInr).replace('₹', '')}</span>
              <span className="text-xs text-slate-400">capital</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={isExpanded}
            aria-controls={detailsId}
            className="inline-flex min-h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-sage-border px-3 py-1.5 text-xs font-medium text-navy-900 transition-colors hover:bg-sage-tint sm:self-center"
          >
            <span>{isExpanded ? 'Hide details' : 'View details'}</span>
            {isExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {isExpanded && <CompanyDetails id={detailsId} company={company} />}
    </article>
  );
}
