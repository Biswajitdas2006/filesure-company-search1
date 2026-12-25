import { describe, expect, it } from 'vitest';
import { getAllCompanies } from '../services/companyDataService';
import { createCompanySearchEngine } from '../services/searchService';

describe('createCompanySearchEngine', () => {
  const companies = getAllCompanies();
  const engine = createCompanySearchEngine(companies);

  it('returns an exact CIN match with highest priority', () => {
    const results = engine.search('U91543WB1991PTC100411');
    expect(results).toHaveLength(1);
    expect(results[0].company.cin).toBe('U91543WB1991PTC100411');
    expect(results[0].company.name).toBe('Quillon Agro India Private Limited');
    expect(results[0].matchType).toBe('cin_exact');
  });

  it('matches CIN ignoring surrounding whitespace, internal spaces, and casing', () => {
    const results = engine.search('  u91543 wb 1991 ptc 100411  ');
    expect(results).toHaveLength(1);
    expect(results[0].company.cin).toBe('U91543WB1991PTC100411');
    expect(results[0].matchType).toBe('cin_exact');
  });

  it('matches exact current company name and disambiguates duplicates', () => {
    const results = engine.search('Manthan Logistics Private Limited');
    expect(results.length).toBeGreaterThanOrEqual(5);
    const exactMatches = results.filter((r) => r.matchType === 'name_exact');
    expect(exactMatches).toHaveLength(5);
    const uniqueCins = new Set(exactMatches.map((r) => r.company.cin));
    expect(uniqueCins.size).toBe(5);
  });

  it('matches previous company names and preserves former-name match metadata', () => {
    const results = engine.search('Everline Foods Pvt Ltd');
    const hit = results.find((r) => r.company.cin === 'U91543WB1991PTC100411');
    expect(hit).toBeDefined();
    expect(hit?.matchType).toBe('previous_name_exact');
    expect(hit?.matchedField).toBe('previousName');
  });

  it('ranks exact current name matches ahead of exact previous name matches', () => {
    const results = engine.search('Udayan Healthcare Limited');
    const currentHitIndex = results.findIndex(
      (r) => r.company.cin === 'U42279DL2015PLC104384',
    );
    const previousHitIndex = results.findIndex(
      (r) => r.company.cin === 'U86586MH2014PLC102740',
    );
    expect(currentHitIndex).toBeGreaterThanOrEqual(0);
    expect(previousHitIndex).toBeGreaterThan(currentHitIndex);
    expect(results[currentHitIndex].matchType).toBe('name_exact');
    expect(results[previousHitIndex].matchType).toBe('previous_name_exact');
  });

  it('supports corporate abbreviations (Pvt Ltd <-> Private Limited)', () => {
    const results = engine.search('everline foods private limited');
    const prevHit = results.find((r) => r.company.cin === 'U91543WB1991PTC100411');
    expect(prevHit).toBeDefined();
    expect(prevHit?.matchType).toBe('previous_name_exact');

    const manthan = engine.search('Manthan Logistics Pvt Ltd');
    expect(manthan.some((r) => r.matchType === 'name_exact')).toBe(true);
  });

  it('ignores punctuation differences such as parentheses around (India)', () => {
    const results = engine.search('Girnar Infra India Limited');
    const hit = results.find((r) => r.company.cin === 'U75355DL2019PLC103562');
    expect(hit).toBeDefined();
    expect(hit?.matchType).toBe('name_exact');
  });

  it('matches partial company names and prefixes', () => {
    const results = engine.search('bluepeak');
    expect(results.length).toBeGreaterThan(10);
    expect(results[0].company.name.toLowerCase().startsWith('bluepeak')).toBe(true);
    expect(results[0].matchType).toBe('name_prefix');
  });

  it('tolerates minor spelling mistakes via fuzzy matching', () => {
    const chandika = engine.search('Chandka Textles');
    expect(chandika.length).toBeGreaterThan(0);
    expect(
      chandika.some((r) => r.company.name.includes('Chandika Textiles')),
    ).toBe(true);
    expect(chandika[0].matchType).toBe('name_fuzzy');

    const bluepeak = engine.search('bluepek chemcals');
    expect(bluepeak.length).toBeGreaterThan(0);
    expect(bluepeak[0].company.name).toContain('Bluepeak Chemicals');

    const formerTypo = engine.search('everline fods');
    expect(
      formerTypo.some((r) => r.company.cin === 'U91543WB1991PTC100411'),
    ).toBe(true);

    // Adjacent transposition in short 4-letter word ("argo" <-> "agro")
    const transposed = engine.search('quillon argo india');
    expect(
      transposed.some((r) => r.company.cin === 'U91543WB1991PTC100411'),
    ).toBe(true);

    // Old-name typo
    const oldNameTypo = engine.search('harbourly electrcals');
    expect(
      oldNameTypo.some((r) => r.company.cin === 'U16488TG1997PTC100685'),
    ).toBe(true);

    // Single-word transposed/typo queries (where Fuse.js Bitap scores >= 0.45)
    const argo = engine.search('argo');
    expect(argo.length).toBeGreaterThan(0);
    expect(
      argo.some(
        (r) =>
          r.company.name.toLowerCase().includes('agro') ||
          r.company.previousNames.some((n) => n.toLowerCase().includes('agro')),
      ),
    ).toBe(true);

    for (const [typo, expected] of [
      ['fods', 'foods'],
      ['stels', 'steels'],
      ['infar', 'infra'],
      ['chemcials', 'chemicals'],
    ] as const) {
      const hits = engine.search(typo);
      expect(hits.length).toBeGreaterThan(0);
      expect(
        hits.some(
          (r) =>
            r.company.name.toLowerCase().includes(expected) ||
            r.company.previousNames.some((n) =>
              n.toLowerCase().includes(expected),
            ),
        ),
      ).toBe(true);
    }
  });

  it('tolerates minor spelling mistakes in company numbers (CIN)', () => {
    const cases = [
      'U91543WB1991PTC100412', // 1 wrong digit
      'U91543WB1991PTC1O0411', // O instead of 0
      'U91543BW1991PTC100411', // adjacent transposition WB <-> BW
      'U9154WB1991PTC100411',  // missing digit
      'U91543WB1991PTC1004111', // 1 extra digit (22 chars)
      'U91543WB1992PTC100412', // 2 edits
    ];

    for (const typoCin of cases) {
      const results = engine.search(typoCin);
      expect(results).toHaveLength(1);
      expect(results[0].company.cin).toBe('U91543WB1991PTC100411');
      expect(results[0].matchType).toBe('cin_fuzzy');
      expect(results[0].matchedField).toBe('cin');
    }

    // Unrelated CIN-like numbers must not return false positives
    expect(engine.search('U99999XX2020PTC999999')).toHaveLength(0);
    expect(engine.search('U12345MH2020PTC100000')).toHaveLength(0);
  });

  it('handles case-insensitive partial CIN queries', () => {
    const results = engine.search('ptc100411');
    expect(results).toHaveLength(1);
    expect(results[0].company.cin).toBe('U91543WB1991PTC100411');
    expect(results[0].matchType).toBe('cin_partial');
  });

  it('returns no results for empty, whitespace-only, invalid symbol-only, or unmatched queries', () => {
    expect(engine.search('')).toHaveLength(0);
    expect(engine.search('    ')).toHaveLength(0);
    expect(engine.search('!!!@@@###')).toHaveLength(0);
    expect(engine.search('zzzzqqqqxxxx999')).toHaveLength(0);
    expect(engine.search('microsoft corporation')).toHaveLength(0);
    expect(engine.search('amazon india')).toHaveLength(0);
    expect(engine.search('google')).toHaveLength(0);
  });

  it('handles very long search queries safely without throwing', () => {
    const veryLong = 'Manthan Logistics '.repeat(40);
    const results = engine.search(veryLong);
    expect(Array.isArray(results)).toBe(true);
  });
});
