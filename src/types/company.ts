/**
 * Exact raw CSV column structure preserved verbatim from `companies.csv`
 * for lossless CSV export and auditability.
 */
export interface RawCompanyRecord {
  company_number: string;
  name: string;
  old_name: string;
  state: string;
  incorporated: string;
  status: string;
  paid_up_capital_inr: string;
}

/**
 * Normalized company record derived strictly from the supplied dataset.
 * No fabricated fields are added.
 */
export interface Company {
  id: string;
  cin: string;
  name: string;
  previousNames: string[];
  state: string;
  incorporated: string;
  status: string;
  paidUpCapitalInr: number;
  raw: RawCompanyRecord;
}

export type MatchType =
  | 'cin_exact'
  | 'name_exact'
  | 'previous_name_exact'
  | 'name_prefix'
  | 'previous_name_prefix'
  | 'cin_partial'
  | 'name_substring'
  | 'name_tokens'
  | 'previous_name_substring'
  | 'previous_name_tokens'
  | 'name_fuzzy'
  | 'previous_name_fuzzy'
  | 'cin_fuzzy';

export type MatchedField = 'name' | 'previousName' | 'cin';

export interface SearchResultItem {
  company: Company;
  score: number;
  matchType: MatchType;
  matchedField: MatchedField;
  matchedValue: string;
  /** Lower is better for Fuse.js matches; undefined for deterministic matches */
  fuzzyScore?: number;
}

export interface SearchFilters {
  state: string;
  status: string;
}

export interface FilterOption {
  value: string;
  count: number;
}

export interface DatasetStats {
  totalCompanies: number;
  activeCompanies: number;
  companiesWithPreviousName: number;
  stateCount: number;
  distinctNameCount: number;
  sharedNameGroupCount: number;
  totalPaidUpCapitalInr: number;
  earliestIncorporationYear: number;
  latestIncorporationYear: number;
}

export interface QueryValidationResult {
  rawQuery: string;
  trimmedQuery: string;
  effectiveQuery: string;
  isEmpty: boolean;
  isTooLong: boolean;
  isInvalid: boolean;
  warningMessage: string | null;
}

export interface CinMetadata {
  listingCode: string;
  listingLabel: string;
  industryCode: string;
  stateCode: string;
  incorporationYear: string;
  companyClassCode: string;
  companyClassLabel: string;
  registrationNumber: string;
}
