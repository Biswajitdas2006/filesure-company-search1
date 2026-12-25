import { describe, expect, it } from 'vitest';
import { getAllCompanies } from '../services/companyDataService';
import {
  buildCsvFilename,
  escapeCsvCell,
  generateCompaniesCsv,
  neutralizeCsvFormula,
} from '../services/csvService';
import type { Company } from '../types/company';

describe('csvService', () => {
  const companies = getAllCompanies();

  it('exports all 600 records with exact original headers and UTF-8 BOM', () => {
    const csv = generateCompaniesCsv(companies, { includeBom: true });
    expect(csv.startsWith('\uFEFF')).toBe(true);

    const lines = csv.replace(/^\uFEFF/, '').trimEnd().split('\r\n');
    expect(lines).toHaveLength(601);
    expect(lines[0]).toBe(
      'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr',
    );
    expect(lines[1]).toBe(
      'U63241UP2023PTC100000,Chandika Textiles Private Limited,,Uttar Pradesh,2023-07-22,Strike Off,14200000',
    );
  });

  it('preserves previous names and supports exporting filtered subsets', () => {
    const subset = companies.filter((c) => c.cin === 'U91543WB1991PTC100411');
    const csv = generateCompaniesCsv(subset, { includeBom: false });
    const lines = csv.trimEnd().split('\r\n');
    expect(lines).toHaveLength(2);
    expect(lines[1]).toContain('Everline Foods Pvt Ltd');
  });

  it('escapes commas, double quotes, line breaks, and preserves Unicode', () => {
    expect(escapeCsvCell('Alpha, Beta Pvt Ltd')).toBe('"Alpha, Beta Pvt Ltd"');
    expect(escapeCsvCell('Say "Hello" Ltd')).toBe('"Say ""Hello"" Ltd"');
    expect(escapeCsvCell('Line 1\nLine 2')).toBe('"Line 1\nLine 2"');
    expect(escapeCsvCell('₹1,42,00,000')).toBe('"₹1,42,00,000"');
    expect(escapeCsvCell('सूर्य Enterprises')).toBe('सूर्य Enterprises');
  });

  it('neutralizes spreadsheet formula injection prefixes', () => {
    expect(neutralizeCsvFormula('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)");
    expect(neutralizeCsvFormula('+cmd|calc')).toBe("'+cmd|calc");
    expect(neutralizeCsvFormula('-10+20')).toBe("'-10+20");
    expect(neutralizeCsvFormula('@evil()')).toBe("'@evil()");
    expect(neutralizeCsvFormula('\tcmd')).toBe("'\tcmd");
    expect(escapeCsvCell('=HYPERLINK("http://example.com")')).toBe(
      `"'=HYPERLINK(""http://example.com"")"`,
    );

    const malicious: Company = {
      id: 'U00000MH2020PTC000001',
      cin: 'U00000MH2020PTC000001',
      name: '=1+1',
      previousNames: ['+old'],
      state: 'Maharashtra',
      incorporated: '2020-01-01',
      status: 'Active',
      paidUpCapitalInr: 100000,
      raw: {
        company_number: 'U00000MH2020PTC000001',
        name: '=1+1',
        old_name: '+old',
        state: 'Maharashtra',
        incorporated: '2020-01-01',
        status: 'Active',
        paid_up_capital_inr: '100000',
      },
    };
    const csv = generateCompaniesCsv([malicious], { includeBom: false });
    expect(csv).toContain("'=1+1");
    expect(csv).toContain("'+old");
  });

  it('generates meaningful filenames for all and filtered exports', () => {
    const fixedDate = new Date('2026-12-25T10:00:00.000Z');
    expect(buildCsvFilename('all', 600, fixedDate)).toBe(
      'filesure-companies-all-600-2026-12-25.csv',
    );
    expect(buildCsvFilename('filtered', 12, fixedDate)).toBe(
      'filesure-companies-filtered-12-2026-12-25.csv',
    );
  });
});
