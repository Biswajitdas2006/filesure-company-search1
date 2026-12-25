import type { Company } from '../types/company';
import { CSV_HEADERS } from '../utils/constants';

/**
 * Characters that spreadsheet applications (Excel, LibreOffice Calc, Google Sheets)
 * can interpret as the start of a formula, risking CSV formula injection.
 */
const FORMULA_PREFIX_PATTERN = /^[=+\-@\t\r]/;

/**
 * Neutralizes spreadsheet formula injection by prefixing risky string cells
 * with a single quote, following OWASP CSV injection mitigation guidance.
 */
export function neutralizeCsvFormula(value: string): string {
  if (FORMULA_PREFIX_PATTERN.test(value)) {
    return `'${value}`;
  }
  return value;
}

/**
 * Escapes a single CSV field according to RFC 4180 after neutralizing
 * potential formula prefixes.
 */
export function escapeCsvCell(value: string): string {
  const safeValue = neutralizeCsvFormula(value);
  const needsQuotes = /[",\r\n]/.test(safeValue);
  if (!needsQuotes) return safeValue;
  return `"${safeValue.replace(/"/g, '""')}"`;
}

/**
 * Serializes company records into a UTF-8 RFC 4180 CSV string using the
 * preserved original raw column values so no dataset fidelity is lost.
 */
export function generateCompaniesCsv(
  companies: readonly Company[],
  options: { includeBom?: boolean } = {},
): string {
  const { includeBom = true } = options;
  const headerLine = CSV_HEADERS.map((h) => escapeCsvCell(h)).join(',');

  const dataLines = companies.map((company) => {
    const { raw } = company;
    return CSV_HEADERS.map((header) => escapeCsvCell(String(raw[header] ?? ''))).join(',');
  });

  const csvBody = [headerLine, ...dataLines].join('\r\n') + '\r\n';
  return includeBom ? `\uFEFF${csvBody}` : csvBody;
}

/**
 * Builds a descriptive, filesystem-safe download filename for CSV exports.
 */
export function buildCsvFilename(
  scope: 'all' | 'filtered',
  recordCount: number,
  date: Date = new Date(),
): string {
  const dateStamp = date.toISOString().slice(0, 10);
  return `filesure-companies-${scope}-${recordCount}-${dateStamp}.csv`;
}

/**
 * Triggers a browser file download for the given UTF-8 CSV content.
 */
export function downloadCompaniesCsv(
  companies: readonly Company[],
  scope: 'all' | 'filtered',
): { filename: string; count: number } {
  const csv = generateCompaniesCsv(companies, { includeBom: true });
  const filename = buildCsvFilename(scope, companies.length);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Release the object URL after the browser initiates the download.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  return { filename, count: companies.length };
}
