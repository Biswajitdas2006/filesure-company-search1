import { describe, expect, it } from 'vitest';
import { getAllCompanies } from '../services/companyDataService';
import { applyFilters, hasActiveFilters } from '../services/filterService';
import { createCompanySearchEngine } from '../services/searchService';
import { ALL_FILTER_VALUE } from '../utils/constants';

describe('filterService', () => {
  const companies = getAllCompanies();
  const engine = createCompanySearchEngine(companies);
  const allResults = engine.getAllAsResults();

  it('returns all records when no filters are active', () => {
    const filters = { state: ALL_FILTER_VALUE, status: ALL_FILTER_VALUE };
    expect(hasActiveFilters(filters)).toBe(false);
    expect(applyFilters(allResults, filters)).toHaveLength(600);
  });

  it('filters accurately by state', () => {
    const filters = { state: 'Maharashtra', status: ALL_FILTER_VALUE };
    expect(hasActiveFilters(filters)).toBe(true);
    const filtered = applyFilters(allResults, filters);
    expect(filtered).toHaveLength(60);
    expect(filtered.every((r) => r.company.state === 'Maharashtra')).toBe(true);
  });

  it('filters accurately by status', () => {
    const filters = { state: ALL_FILTER_VALUE, status: 'Active' };
    const filtered = applyFilters(allResults, filters);
    expect(filtered).toHaveLength(339);
    expect(filtered.every((r) => r.company.status === 'Active')).toBe(true);
  });

  it('applies state and status filters together while preserving search ranking', () => {
    const searchHits = engine.search('Manthan');
    const filtered = applyFilters(searchHits, {
      state: 'Telangana',
      status: 'Active',
    });
    expect(filtered.length).toBeGreaterThan(0);
    expect(
      filtered.every(
        (r) => r.company.state === 'Telangana' && r.company.status === 'Active',
      ),
    ).toBe(true);
    for (let i = 1; i < filtered.length; i++) {
      expect(filtered[i - 1].score).toBeGreaterThanOrEqual(filtered[i].score);
    }
  });

  it('returns zero results when combined filters exclude all matches', () => {
    const searchHits = engine.search('U91543WB1991PTC100411');
    expect(searchHits).toHaveLength(1);
    const filtered = applyFilters(searchHits, {
      state: 'Karnataka',
      status: 'Strike Off',
    });
    expect(filtered).toHaveLength(0);
  });
});
