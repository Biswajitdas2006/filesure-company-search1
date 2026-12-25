import type { QueryValidationResult } from '../types/company';
import { MAX_QUERY_LENGTH } from './constants';

const CONTROL_CHAR_PATTERN = /[\p{Cc}\p{Cf}]/gu;

/**
 * Strips non-printable control characters and validates length/usability
 * before passing user input to the search engine.
 */
export function validateSearchQuery(rawQuery: string): QueryValidationResult {
  const sanitized = rawQuery.replace(CONTROL_CHAR_PATTERN, '');
  const trimmedQuery = sanitized.trim();

  if (!trimmedQuery) {
    return {
      rawQuery,
      trimmedQuery: '',
      effectiveQuery: '',
      isEmpty: true,
      isTooLong: false,
      isInvalid: false,
      warningMessage: null,
    };
  }

  const hasAlphanumeric = /[a-z0-9]/i.test(trimmedQuery);
  if (!hasAlphanumeric) {
    return {
      rawQuery,
      trimmedQuery,
      effectiveQuery: '',
      isEmpty: false,
      isTooLong: false,
      isInvalid: true,
      warningMessage:
        'Please enter letters or numbers such as a company name, previous name, or CIN.',
    };
  }

  const isTooLong = trimmedQuery.length > MAX_QUERY_LENGTH;
  const effectiveQuery = isTooLong
    ? trimmedQuery.slice(0, MAX_QUERY_LENGTH).trim()
    : trimmedQuery;

  return {
    rawQuery,
    trimmedQuery,
    effectiveQuery,
    isEmpty: false,
    isTooLong,
    isInvalid: false,
    warningMessage: isTooLong
      ? `Search query exceeds ${MAX_QUERY_LENGTH} characters. Matching uses the first ${MAX_QUERY_LENGTH} characters to keep results fast.`
      : null,
  };
}
