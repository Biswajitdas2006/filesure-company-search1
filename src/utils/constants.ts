import type { MatchType } from '../types/company';

export const ALL_FILTER_VALUE = 'ALL';

export const MAX_QUERY_LENGTH = 120;
export const MIN_FUZZY_QUERY_LENGTH = 3;
export const MIN_PARTIAL_CIN_LENGTH = 4;
export const RESULTS_PER_PAGE = 20;

export const FUZZY_CIN_CONFIG = {
  minLength: 19,
  maxLength: 23,
  maxDistance: 2,
} as const;

export const FUSE_CONFIG = {
  threshold: 0.38,
  distance: 120,
  minMatchCharLength: 2,
  ignoreLocation: true,
  ignoreFieldNorm: true,
  includeScore: true,
  maxAllowedScore: 0.45,
} as const;

export const CSV_HEADERS = [
  'company_number',
  'name',
  'old_name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
] as const;

/**
 * Curated example searches sourced directly from the supplied 600-company dataset
 * so users can immediately test exact duplicates, previous names, CINs,
 * abbreviations, punctuation normalization, and typo tolerance.
 */
export interface SampleQuery {
  label: string;
  query: string;
  hint: string;
}

export const SAMPLE_QUERIES: readonly SampleQuery[] = [
  {
    label: 'Manthan Logistics',
    query: 'Manthan Logistics',
    hint: '5 similar names',
  },
  {
    label: 'Everline Foods Pvt Ltd',
    query: 'Everline Foods Pvt Ltd',
    hint: 'Previous name',
  },
  {
    label: 'U91543WB1991PTC100411',
    query: 'U91543WB1991PTC100411',
    hint: 'Exact CIN',
  },
  {
    label: 'Girnar Infra India',
    query: 'Girnar Infra India',
    hint: 'Punctuation-free',
  },
  {
    label: 'Chandka Textles',
    query: 'Chandka Textles',
    hint: 'Typo tolerant',
  },
  {
    label: 'Udayan Healthcare Limited',
    query: 'Udayan Healthcare Limited',
    hint: 'Current + former',
  },
];

export const MATCH_TYPE_LABELS: Record<MatchType, string> = {
  cin_exact: 'Exact CIN',
  name_exact: 'Exact Name',
  previous_name_exact: 'Previous Name',
  name_prefix: 'Prefix Match',
  previous_name_prefix: 'Former Name Prefix',
  cin_partial: 'CIN Match',
  name_substring: 'Name Match',
  name_tokens: 'Name Match',
  previous_name_substring: 'Former Name Match',
  previous_name_tokens: 'Former Name Match',
  name_fuzzy: 'Fuzzy Match',
  previous_name_fuzzy: 'Fuzzy (Former Name)',
  cin_fuzzy: 'Fuzzy (CIN)',
};

export const STATUS_BADGE_STYLES: Record<string, { bg: string; text: string; border: string; dot: string }> = {
  Active: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    dot: 'bg-emerald-500',
  },
  Amalgamated: {
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
    dot: 'bg-sky-500',
  },
  'Strike Off': {
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200',
    dot: 'bg-rose-500',
  },
  'Under Liquidation': {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    dot: 'bg-amber-500',
  },
};

export const DEFAULT_STATUS_BADGE_STYLE = {
  bg: 'bg-slate-100',
  text: 'text-slate-700',
  border: 'border-slate-200',
  dot: 'bg-slate-400',
};
