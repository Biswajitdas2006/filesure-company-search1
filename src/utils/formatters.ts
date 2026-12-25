import type { CinMetadata } from '../types/company';

const INDIAN_CURRENCY_FORMATTER = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const DATE_FORMATTER = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * Formats an exact INR integer using Indian digit grouping (e.g., ₹1,42,00,000).
 */
export function formatInrExact(amount: number): string {
  return INDIAN_CURRENCY_FORMATTER.format(amount);
}

/**
 * Formats INR into a concise Indian scale representation (Cr / Lakh)
 * for rapid visual comparison across similar company names.
 */
export function formatInrCompact(amount: number): string {
  if (amount >= 10_000_000) {
    const cr = amount / 10_000_000;
    return `₹${Number.isInteger(cr) ? cr.toFixed(0) : cr.toFixed(2).replace(/0$/, '')} Cr`;
  }
  if (amount >= 100_000) {
    const lakh = amount / 100_000;
    return `₹${Number.isInteger(lakh) ? lakh.toFixed(0) : lakh.toFixed(2).replace(/0$/, '')} L`;
  }
  return formatInrExact(amount);
}

/**
 * Formats an ISO YYYY-MM-DD incorporation date into a readable Indian format
 * (e.g., 22 Jul 2023) using UTC to avoid timezone day-shift bugs.
 */
export function formatDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) {
    return isoDate;
  }
  const [year, month, day] = parts;
  return DATE_FORMATTER.format(new Date(Date.UTC(year, month - 1, day)));
}

/**
 * Deterministically decodes the standard 21-character Indian CIN structure.
 * Every returned value is derived strictly from the CIN string itself.
 */
export function decodeCinMetadata(cin: string): CinMetadata | null {
  const match = cin.match(/^([UL])(\d{5})([A-Z]{2})(\d{4})([A-Z]{3})(\d{6})$/);
  if (!match) return null;

  const [
    ,
    listingCode,
    industryCode,
    stateCode,
    incorporationYear,
    companyClassCode,
    registrationNumber,
  ] = match;

  const listingLabel = listingCode === 'L' ? 'Listed' : 'Unlisted';
  const companyClassLabel =
    companyClassCode === 'PTC'
      ? 'Private Limited Company (PTC)'
      : companyClassCode === 'PLC'
        ? 'Public Limited Company (PLC)'
        : companyClassCode;

  return {
    listingCode,
    listingLabel,
    industryCode,
    stateCode,
    incorporationYear,
    companyClassCode,
    companyClassLabel,
    registrationNumber,
  };
}
