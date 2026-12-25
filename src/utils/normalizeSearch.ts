/**
 * Common Indian corporate abbreviations mapped to canonical expanded tokens
 * so queries like "Pvt Ltd" match "Private Limited" and vice versa.
 */
const ABBREVIATION_MAP: Readonly<Record<string, string>> = {
  pvt: 'private',
  ltd: 'limited',
  co: 'company',
  corp: 'corporation',
  ind: 'india',
  intl: 'international',
  mfg: 'manufacturing',
  engg: 'engineering',
  eng: 'engineering',
  tech: 'technologies',
  svcs: 'services',
  svc: 'service',
  hldgs: 'holdings',
  ent: 'enterprises',
  trdg: 'trading',
  log: 'logistics',
  hc: 'healthcare',
};

/**
 * Strips punctuation and collapses whitespace while preserving lowercase
 * alphanumeric tokens for consistent comparison and display highlighting.
 */
export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalizes a company name or search query by stripping punctuation,
 * collapsing whitespace, and expanding common Indian corporate abbreviations.
 */
export function normalizeCompanyName(value: string): string {
  const base = normalizeText(value);
  if (!base) return '';

  return base
    .split(' ')
    .map((token) => ABBREVIATION_MAP[token] ?? token)
    .join(' ');
}

/**
 * Produces a compact uppercase alphanumeric string used strictly for
 * CIN matching (ignoring surrounding spaces, hyphens, or accidental separators).
 */
export function normalizeCin(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Splits normalized text into unique non-empty tokens.
 */
export function tokenize(value: string): string[] {
  const normalized = normalizeCompanyName(value);
  return normalized ? normalized.split(' ') : [];
}

/**
 * Returns true if the query contains both letters and digits and has no
 * lowercase-only word structure, suggesting the user may be entering a CIN
 * or partial CIN.
 */
export function looksLikeCinQuery(value: string): boolean {
  const compact = normalizeCin(value);
  if (compact.length < 4 || compact.length > 23) return false;
  return /^[A-Z0-9]+$/.test(compact) && /\d/.test(compact);
}

/**
 * Computes safe highlight segments for a target display string without ever
 * generating HTML strings. Matches raw substring first, then individual
 * query tokens (including abbreviation pairs like "pvt" -> "Private").
 */
export interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

const REVERSE_TERM_ALIASES: Readonly<Record<string, string[]>> = {
  pvt: ['private', 'pvt'],
  private: ['private', 'pvt'],
  ltd: ['limited', 'ltd'],
  limited: ['limited', 'ltd'],
  ind: ['india', 'ind'],
  india: ['india', 'ind'],
  co: ['company', 'co'],
  company: ['company', 'co'],
  corp: ['corporation', 'corp'],
  corporation: ['corporation', 'corp'],
};

export function getHighlightSegments(
  text: string,
  query: string,
): HighlightSegment[] {
  const trimmed = query.trim();
  if (!trimmed || !text) {
    return [{ text, highlighted: false }];
  }

  const lowerText = text.toLowerCase();
  const lowerQuery = trimmed.toLowerCase();

  // Direct case-insensitive substring match takes priority for crisp highlighting.
  const directIdx = lowerText.indexOf(lowerQuery);
  if (directIdx !== -1 && lowerQuery.length > 0) {
    const segments: HighlightSegment[] = [];
    if (directIdx > 0) {
      segments.push({ text: text.slice(0, directIdx), highlighted: false });
    }
    segments.push({
      text: text.slice(directIdx, directIdx + lowerQuery.length),
      highlighted: true,
    });
    if (directIdx + lowerQuery.length < text.length) {
      segments.push({
        text: text.slice(directIdx + lowerQuery.length),
        highlighted: false,
      });
    }
    return segments;
  }

  // Otherwise highlight matching individual words (including pvt/private, ltd/limited).
  const rawTokens = normalizeText(trimmed)
    .split(' ')
    .filter((token) => token.length >= 2);

  if (rawTokens.length === 0) {
    return [{ text, highlighted: false }];
  }

  const termSet = new Set<string>();
  for (const token of rawTokens) {
    const aliases = REVERSE_TERM_ALIASES[token];
    if (aliases) {
      for (const alias of aliases) termSet.add(alias);
    } else {
      termSet.add(token);
    }
  }

  const ranges: Array<[number, number]> = [];
  for (const term of termSet) {
    let searchFrom = 0;
    while (searchFrom < lowerText.length) {
      const idx = lowerText.indexOf(term, searchFrom);
      if (idx === -1) break;
      ranges.push([idx, idx + term.length]);
      searchFrom = idx + term.length;
    }
  }

  if (ranges.length === 0) {
    return [{ text, highlighted: false }];
  }

  // Merge overlapping or adjacent highlight ranges.
  ranges.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [ranges[0]];
  for (let i = 1; i < ranges.length; i++) {
    const current = ranges[i];
    const last = merged[merged.length - 1];
    if (current[0] <= last[1]) {
      last[1] = Math.max(last[1], current[1]);
    } else {
      merged.push(current);
    }
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), highlighted: false });
    }
    segments.push({ text: text.slice(start, end), highlighted: true });
    cursor = end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlighted: false });
  }

  return segments;
}
