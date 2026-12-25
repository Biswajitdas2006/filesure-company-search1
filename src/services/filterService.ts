import type { SearchFilters, SearchResultItem } from '../types/company';
import { ALL_FILTER_VALUE } from '../utils/constants';

/**
 * Filters ranked search results by registered state and company status
 * while preserving the existing search ranking order.
 */
export function applyFilters(
  results: readonly SearchResultItem[],
  filters: SearchFilters,
): SearchResultItem[] {
  const filterByState = filters.state !== '' && filters.state !== ALL_FILTER_VALUE;
  const filterByStatus = filters.status !== '' && filters.status !== ALL_FILTER_VALUE;

  if (!filterByState && !filterByStatus) {
    return [...results];
  }

  return results.filter(({ company }) => {
    if (filterByState && company.state !== filters.state) return false;
    if (filterByStatus && company.status !== filters.status) return false;
    return true;
  });
}

/**
 * Returns true if at least one non-default filter is currently applied.
 */
export function hasActiveFilters(filters: SearchFilters): boolean {
  return (
    (filters.state !== '' && filters.state !== ALL_FILTER_VALUE) ||
    (filters.status !== '' && filters.status !== ALL_FILTER_VALUE)
  );
}
