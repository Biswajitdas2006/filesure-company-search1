import { Check, Download } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { downloadCompaniesCsv } from '../services/csvService';
import type { Company } from '../types/company';

interface ExportButtonProps {
  allCompanies: readonly Company[];
  filteredCompanies: readonly Company[];
  showFilteredExport: boolean;
}

export function ExportButton({
  allCompanies,
  filteredCompanies,
  showFilteredExport,
}: ExportButtonProps) {
  const [downloadedScope, setDownloadedScope] = useState<'all' | 'filtered' | null>(
    null,
  );
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function handleExport(scope: 'all' | 'filtered') {
    const target = scope === 'all' ? allCompanies : filteredCompanies;
    if (target.length === 0) return;

    downloadCompaniesCsv(target, scope);
    setDownloadedScope(scope);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setDownloadedScope(null);
    }, 2500);
  }

  const canExportFiltered =
    showFilteredExport &&
    filteredCompanies.length > 0 &&
    filteredCompanies.length < allCompanies.length;

  return (
    <div className="flex flex-wrap items-center gap-2">
      {canExportFiltered && (
        <button
          type="button"
          onClick={() => handleExport('filtered')}
          className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg border border-sage-border-strong bg-sage-pill px-3.5 py-2 text-sm font-medium text-navy-900 transition-colors hover:bg-[#d3e6d6]"
        >
          {downloadedScope === 'filtered' ? (
            <Check className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          ) : (
            <Download className="h-4 w-4" aria-hidden="true" />
          )}
          <span>
            {downloadedScope === 'filtered'
              ? 'Filtered CSV downloaded'
              : `Export Filtered (${filteredCompanies.length})`}
          </span>
        </button>
      )}

      <button
        type="button"
        onClick={() => handleExport('all')}
        className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-lg bg-navy-900 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-navy-800"
      >
        {downloadedScope === 'all' ? (
          <Check className="h-4 w-4 text-emerald-300" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4" aria-hidden="true" />
        )}
        <span>
          {downloadedScope === 'all'
            ? 'All CSV downloaded'
            : `Export All (${allCompanies.length})`}
        </span>
      </button>

      <span className="sr-only" aria-live="polite">
        {downloadedScope === 'all'
          ? `Downloaded CSV containing all ${allCompanies.length} companies.`
          : downloadedScope === 'filtered'
            ? `Downloaded CSV containing ${filteredCompanies.length} filtered companies.`
            : ''}
      </span>
    </div>
  );
}
