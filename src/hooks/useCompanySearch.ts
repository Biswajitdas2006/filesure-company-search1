import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getAllCompanies,
  getDatasetStats,
  getStateOptions,
  getStatusOptions,
} from '../services/companyDataService';
import { applyFilters, hasActiveFilters } from '../services/filterService';
import { createCompanySearchEngine } from '../services/searchService';
import type { SearchFilters, SearchResultItem } from '../types/company';
import { ALL_FILTER_VALUE, RESULTS_PER_PAGE } from '../utils/constants';
import { validateSearchQuery } from '../utils/validation';

const SEARCH_DEBOUNCE_MS = 120;

const DEFAULT_FILTERS: SearchFilters = {
  state: ALL_FILTER_VALUE,
  status: ALL_FILTER_VALUE,
};

export function useCompanySearch() {
  const [query, setQueryState] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>(DEFAULT_FILTERS);
  const [isBrowsingAll, setIsBrowsingAll] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);

  const companies = useMemo(() => getAllCompanies(), []);
  const datasetStats = useMemo(() => getDatasetStats(companies), [companies]);
  const stateOptions = useMemo(() => getStateOptions(companies), [companies]);
  const statusOptions = useMemo(() => getStatusOptions(companies), [companies]);
  const searchEngine = useMemo(() => createCompanySearchEngine(companies), [companies]);

  // Debounce rapid keystrokes while keeping clearing instant for crisp UX.
  useEffect(() => {
    if (!query.trim()) {
      setDebouncedQuery('');
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedQuery(query);
    }, SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [query]);

  const queryValidation = useMemo(
    () => validateSearchQuery(debouncedQuery),
    [debouncedQuery],
  );
  const liveValidation = useMemo(() => validateSearchQuery(query), [query]);

  const filtersActive = hasActiveFilters(filters);
  const hasSearchQuery = !queryValidation.isEmpty;
  const shouldShowResults = hasSearchQuery || filtersActive || isBrowsingAll;

  const isSearching = query.trim() !== debouncedQuery.trim();

  const rawResults: SearchResultItem[] = useMemo(() => {
    if (queryValidation.isInvalid) {
      return [];
    }
    if (hasSearchQuery) {
      return searchEngine.search(debouncedQuery);
    }
    if (filtersActive || isBrowsingAll) {
      return searchEngine.getAllAsResults();
    }
    return [];
  }, [
    debouncedQuery,
    filtersActive,
    hasSearchQuery,
    isBrowsingAll,
    queryValidation.isInvalid,
    searchEngine,
  ]);

  const filteredResults = useMemo(
    () => applyFilters(rawResults, filters),
    [rawResults, filters],
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredResults.length / RESULTS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);

  const paginatedResults = useMemo(() => {
    const start = (safePage - 1) * RESULTS_PER_PAGE;
    return filteredResults.slice(start, start + RESULTS_PER_PAGE);
  }, [filteredResults, safePage]);

  const filteredCompanies = useMemo(
    () => filteredResults.map((item) => item.company),
    [filteredResults],
  );

  const setQuery = useCallback((nextQuery: string) => {
    setQueryState(nextQuery);
    setCurrentPage(1);
    if (nextQuery.trim()) {
      setIsBrowsingAll(false);
    }
  }, []);

  const applySampleQuery = useCallback((sampleQuery: string) => {
    setQueryState(sampleQuery);
    setDebouncedQuery(sampleQuery);
    setCurrentPage(1);
    setIsBrowsingAll(false);
  }, []);

  const setStateFilter = useCallback((state: string) => {
    setFilters((prev) => ({ ...prev, state }));
    setCurrentPage(1);
  }, []);

  const setStatusFilter = useCallback((status: string) => {
    setFilters((prev) => ({ ...prev, status }));
    setCurrentPage(1);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setCurrentPage(1);
  }, []);

  const clearAll = useCallback(() => {
    setQueryState('');
    setDebouncedQuery('');
    setFilters(DEFAULT_FILTERS);
    setIsBrowsingAll(false);
    setCurrentPage(1);
  }, []);

  const browseAll = useCallback(() => {
    setQueryState('');
    setDebouncedQuery('');
    setIsBrowsingAll(true);
    setCurrentPage(1);
  }, []);

  return {
    allCompanies: companies,
    datasetStats,
    stateOptions,
    statusOptions,
    query,
    debouncedQuery,
    setQuery,
    applySampleQuery,
    filters,
    filtersActive,
    setStateFilter,
    setStatusFilter,
    clearFilters,
    clearAll,
    browseAll,
    isBrowsingAll,
    shouldShowResults,
    hasSearchQuery,
    isSearching,
    queryValidation,
    liveValidation,
    rawResultCount: rawResults.length,
    results: filteredResults,
    paginatedResults,
    filteredCompanies,
    currentPage: safePage,
    totalPages,
    setCurrentPage,
  };
}
