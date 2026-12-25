import { describe, expect, it } from 'vitest';
import {
  getAllCompanies,
  getDatasetStats,
  getStateOptions,
  getStatusOptions,
} from '../services/companyDataService';

const CIN_REGEX = /^[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;

describe('Company dataset integrity', () => {
  const companies = getAllCompanies();

  it('contains all 600 supplied company records', () => {
    expect(companies).toHaveLength(600);
  });

  it('has unique, valid 21-character CINs for every record', () => {
    const seen = new Set<string>();
    for (const company of companies) {
      expect(company.cin).toMatch(CIN_REGEX);
      expect(company.id).toBe(company.cin);
      expect(seen.has(company.cin)).toBe(false);
      seen.add(company.cin);
    }
    expect(seen.size).toBe(600);
  });

  it('has all required fields populated without malformed values', () => {
    for (const company of companies) {
      expect(company.name.trim().length).toBeGreaterThan(0);
      expect(company.state.trim().length).toBeGreaterThan(0);
      expect(company.status.trim().length).toBeGreaterThan(0);
      expect(company.incorporated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isFinite(company.paidUpCapitalInr)).toBe(true);
      expect(company.paidUpCapitalInr).toBeGreaterThan(0);
      // Verify raw record matches normalized record
      expect(company.raw.company_number).toBe(company.cin);
      expect(company.raw.name).toBe(company.name);
      expect(company.raw.state).toBe(company.state);
      expect(company.raw.status).toBe(company.status);
      expect(company.raw.incorporated).toBe(company.incorporated);
      expect(Number(company.raw.paid_up_capital_inr)).toBe(company.paidUpCapitalInr);
    }
  });

  it('preserves previous names accurately (90 records with old_name)', () => {
    const withOldName = companies.filter((c) => c.previousNames.length > 0);
    expect(withOldName).toHaveLength(90);

    for (const company of withOldName) {
      expect(company.previousNames[0]).toBe(company.raw.old_name);
    }

    const withoutOldName = companies.filter((c) => c.previousNames.length === 0);
    expect(withoutOldName).toHaveLength(510);
    for (const company of withoutOldName) {
      expect(company.raw.old_name).toBe('');
    }
  });

  it('derives accurate state options, status options, and dataset stats', () => {
    const states = getStateOptions(companies);
    const statuses = getStatusOptions(companies);
    const stats = getDatasetStats(companies);

    expect(states).toHaveLength(10);
    expect(states.reduce((sum, s) => sum + s.count, 0)).toBe(600);

    expect(statuses).toHaveLength(4);
    expect(statuses.map((s) => s.value)).toEqual(
      expect.arrayContaining(['Active', 'Amalgamated', 'Strike Off', 'Under Liquidation']),
    );
    expect(statuses.reduce((sum, s) => sum + s.count, 0)).toBe(600);

    expect(stats.totalCompanies).toBe(600);
    expect(stats.activeCompanies).toBe(339);
    expect(stats.companiesWithPreviousName).toBe(90);
    expect(stats.stateCount).toBe(10);
    expect(stats.distinctNameCount).toBe(424);
    expect(stats.earliestIncorporationYear).toBe(1985);
    expect(stats.latestIncorporationYear).toBe(2024);
  });
});
