import Fuse from 'fuse.js';
import type {
  Company,
  MatchType,
  MatchedField,
  SearchResultItem,
} from '../types/company';
import {
  FUSE_CONFIG,
  FUZZY_CIN_CONFIG,
  MIN_FUZZY_QUERY_LENGTH,
  MIN_PARTIAL_CIN_LENGTH,
} from '../utils/constants';
import {
  looksLikeCinQuery,
  normalizeCin,
  normalizeCompanyName,
  tokenize,
} from '../utils/normalizeSearch';
import { validateSearchQuery } from '../utils/validation';

interface IndexedCompany {
  company: Company;
  normalizedName: string;
  nameTokens: string[];
  normalizedPreviousNames: string[];
  previousNameTokens: string[][];
  normalizedCin: string;
}

export interface CompanySearchEngine {
  search: (rawQuery: string) => SearchResultItem[];
  getAllAsResults: () => SearchResultItem[];
}

function buildIndexEntry(company: Company): IndexedCompany {
  const normalizedName = normalizeCompanyName(company.name);
  const normalizedPreviousNames = company.previousNames.map((n) =>
    normalizeCompanyName(n),
  );

  return {
    company,
    normalizedName,
    nameTokens: normalizedName ? normalizedName.split(' ') : [],
    normalizedPreviousNames,
    previousNameTokens: normalizedPreviousNames.map((n) =>
      n ? n.split(' ') : [],
    ),
    normalizedCin: normalizeCin(company.cin),
  };
}

function closenessRatio(queryLength: number, targetLength: number): number {
  if (targetLength <= 0) return 0;
  return Math.min(1, queryLength / targetLength);
}

function allTokensMatchPrefixes(
  queryTokens: string[],
  targetTokens: string[],
): boolean {
  if (queryTokens.length === 0 || targetTokens.length === 0) return false;
  return queryTokens.every((qt) =>
    targetTokens.some((tt) => tt.startsWith(qt)),
  );
}

function evaluateDeterministicMatch(
  entry: IndexedCompany,
  normalizedQuery: string,
  queryTokens: string[],
  compactCinQuery: string,
  isCinLike: boolean,
): {
  score: number;
  matchType: MatchType;
  matchedField: MatchedField;
  matchedValue: string;
} | null {
  const { company } = entry;

  // Tier 1: Exact CIN match
  if (compactCinQuery && entry.normalizedCin === compactCinQuery) {
    return {
      score: 1000,
      matchType: 'cin_exact',
      matchedField: 'cin',
      matchedValue: company.cin,
    };
  }

  // Tier 2: Exact current company name match (normalized for case, punctuation, abbreviations)
  if (normalizedQuery && entry.normalizedName === normalizedQuery) {
    return {
      score: 900,
      matchType: 'name_exact',
      matchedField: 'name',
      matchedValue: company.name,
    };
  }

  // Tier 3: Exact previous company name match
  if (normalizedQuery) {
    for (let i = 0; i < entry.normalizedPreviousNames.length; i++) {
      if (entry.normalizedPreviousNames[i] === normalizedQuery) {
        return {
          score: 800,
          matchType: 'previous_name_exact',
          matchedField: 'previousName',
          matchedValue: company.previousNames[i],
        };
      }
    }
  }

  // Tier 4: Prefix matches (current name prioritized over previous name)
  if (normalizedQuery && entry.normalizedName.startsWith(normalizedQuery)) {
    const ratio = closenessRatio(
      normalizedQuery.length,
      entry.normalizedName.length,
    );
    return {
      score: 740 + ratio * 20,
      matchType: 'name_prefix',
      matchedField: 'name',
      matchedValue: company.name,
    };
  }

  if (normalizedQuery) {
    for (let i = 0; i < entry.normalizedPreviousNames.length; i++) {
      const prevNorm = entry.normalizedPreviousNames[i];
      if (prevNorm.startsWith(normalizedQuery)) {
        const ratio = closenessRatio(normalizedQuery.length, prevNorm.length);
        return {
          score: 700 + ratio * 20,
          matchType: 'previous_name_prefix',
          matchedField: 'previousName',
          matchedValue: company.previousNames[i],
        };
      }
    }
  }

  // Tier 5A: Partial CIN match (only when query looks CIN-like)
  if (
    isCinLike &&
    compactCinQuery.length >= MIN_PARTIAL_CIN_LENGTH &&
    entry.normalizedCin.includes(compactCinQuery)
  ) {
    const isPrefix = entry.normalizedCin.startsWith(compactCinQuery);
    const ratio = closenessRatio(compactCinQuery.length, entry.normalizedCin.length);
    return {
      score: (isPrefix ? 660 : 620) + ratio * 15,
      matchType: 'cin_partial',
      matchedField: 'cin',
      matchedValue: company.cin,
    };
  }

  // Tier 5B: Substring and multi-token prefix matches on current name
  if (normalizedQuery && entry.normalizedName.includes(normalizedQuery)) {
    const ratio = closenessRatio(
      normalizedQuery.length,
      entry.normalizedName.length,
    );
    return {
      score: 630 + ratio * 20,
      matchType: 'name_substring',
      matchedField: 'name',
      matchedValue: company.name,
    };
  }

  if (
    queryTokens.length >= 2 &&
    allTokensMatchPrefixes(queryTokens, entry.nameTokens)
  ) {
    const ratio = closenessRatio(
      normalizedQuery.length,
      entry.normalizedName.length,
    );
    return {
      score: 590 + ratio * 20,
      matchType: 'name_tokens',
      matchedField: 'name',
      matchedValue: company.name,
    };
  }

  // Tier 5C: Substring and multi-token prefix matches on previous names
  if (normalizedQuery) {
    for (let i = 0; i < entry.normalizedPreviousNames.length; i++) {
      const prevNorm = entry.normalizedPreviousNames[i];
      if (prevNorm.includes(normalizedQuery)) {
        const ratio = closenessRatio(normalizedQuery.length, prevNorm.length);
        return {
          score: 560 + ratio * 20,
          matchType: 'previous_name_substring',
          matchedField: 'previousName',
          matchedValue: company.previousNames[i],
        };
      }
    }
  }

  if (queryTokens.length >= 2) {
    for (let i = 0; i < entry.previousNameTokens.length; i++) {
      if (allTokensMatchPrefixes(queryTokens, entry.previousNameTokens[i])) {
        const ratio = closenessRatio(
          normalizedQuery.length,
          entry.normalizedPreviousNames[i].length,
        );
        return {
          score: 520 + ratio * 20,
          matchType: 'previous_name_tokens',
          matchedField: 'previousName',
          matchedValue: company.previousNames[i],
        };
      }
    }
  }

  return null;
}

/**
 * Optimal string alignment (Damerau-Levenshtein) distance supporting
 * insertions, deletions, substitutions, and adjacent transpositions
 * (e.g., "BW" <-> "WB" in a CIN, or "argo" <-> "agro" in a company name).
 */
function damerauLevenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    new Array<number>(n + 1).fill(0),
  );
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
      }
    }
  }
  return dp[m][n];
}

function scoreFuzzyTokenMatch(
  queryTokens: string[],
  targetTokens: string[],
): number | null {
  const meaningful = queryTokens.filter((t) => t.length >= 2);
  if (meaningful.length === 0 || targetTokens.length === 0) return null;

  let matchedCount = 0;
  let totalNormalizedDistance = 0;

  for (const qt of meaningful) {
    const maxDist = qt.length >= 6 ? 2 : qt.length >= 4 ? 1 : 0;
    let bestDist = Infinity;

    for (const tt of targetTokens) {
      if (tt.startsWith(qt) || (tt.length >= 3 && qt.startsWith(tt))) {
        bestDist = 0;
        break;
      }
      if (maxDist === 0) {
        if (tt === qt) {
          bestDist = 0;
          break;
        }
        continue;
      }
      if (Math.abs(tt.length - qt.length) > maxDist + 1) continue;
      const dist = damerauLevenshtein(qt, tt);
      if (dist <= maxDist && dist < bestDist) {
        bestDist = dist;
      }
    }

    if (bestDist <= maxDist) {
      matchedCount++;
      totalNormalizedDistance += bestDist / qt.length;
    }
  }

  // Require all tokens for 1-2 word queries, or >= 67% for longer queries.
  const passed =
    meaningful.length <= 2
      ? matchedCount === meaningful.length
      : matchedCount / meaningful.length >= 0.67;

  if (!passed) return null;

  const avgDistance = totalNormalizedDistance / matchedCount;
  return Math.max(0.1, 1 - avgDistance);
}

function passesFuzzyQualityGate(
  queryTokens: string[],
  targetTokens: string[],
): boolean {
  return scoreFuzzyTokenMatch(queryTokens, targetTokens) !== null;
}

function compareResults(a: SearchResultItem, b: SearchResultItem): number {
  if (b.score !== a.score) return b.score - a.score;
  const nameCmp = a.company.name.localeCompare(b.company.name);
  if (nameCmp !== 0) return nameCmp;
  return a.company.cin.localeCompare(b.company.cin);
}

/**
 * Builds an indexed, reusable hybrid search engine combining deterministic
 * exact/prefix/substring/token/CIN matching with gated Fuse.js fuzzy search.
 */
export function createCompanySearchEngine(
  companies: readonly Company[],
): CompanySearchEngine {
  const index = companies.map(buildIndexEntry);

  const fuse = new Fuse<IndexedCompany>(index, {
    includeScore: FUSE_CONFIG.includeScore,
    includeMatches: true,
    threshold: FUSE_CONFIG.threshold,
    distance: FUSE_CONFIG.distance,
    minMatchCharLength: FUSE_CONFIG.minMatchCharLength,
    ignoreLocation: FUSE_CONFIG.ignoreLocation,
    ignoreFieldNorm: FUSE_CONFIG.ignoreFieldNorm,
    keys: ['normalizedName', 'normalizedPreviousNames'],
  });

  const sortedAllResults: SearchResultItem[] = [...companies]
    .sort((a, b) => a.name.localeCompare(b.name) || a.cin.localeCompare(b.cin))
    .map((company) => ({
      company,
      score: 0,
      matchType: 'name_exact' as const,
      matchedField: 'name' as const,
      matchedValue: company.name,
    }));

  function search(rawQuery: string): SearchResultItem[] {
    const validation = validateSearchQuery(rawQuery);
    if (validation.isEmpty || validation.isInvalid) {
      return [];
    }

    const query = validation.effectiveQuery;
    const normalizedQuery = normalizeCompanyName(query);
    const queryTokens = tokenize(query);
    const compactCinQuery = normalizeCin(query);
    const isCinLike = looksLikeCinQuery(query);

    const results: SearchResultItem[] = [];
    const matchedIds = new Set<string>();

    // Pass 1: Deterministic exact, prefix, CIN, substring, and token matching
    for (const entry of index) {
      const hit = evaluateDeterministicMatch(
        entry,
        normalizedQuery,
        queryTokens,
        compactCinQuery,
        isCinLike,
      );
      if (hit) {
        matchedIds.add(entry.company.id);
        results.push({
          company: entry.company,
          ...hit,
        });
      }
    }

    // Pass 2A: Fuzzy CIN fallback for minor typos in near-complete company numbers
    // (substitutions like O/0, missing/extra digits, and adjacent transpositions like BW/WB).
    const shouldRunFuzzyCin =
      isCinLike &&
      compactCinQuery.length >= FUZZY_CIN_CONFIG.minLength &&
      compactCinQuery.length <= FUZZY_CIN_CONFIG.maxLength;

    if (shouldRunFuzzyCin) {
      for (const entry of index) {
        if (matchedIds.has(entry.company.id)) continue;
        const distance = damerauLevenshtein(compactCinQuery, entry.normalizedCin);
        if (distance > 0 && distance <= FUZZY_CIN_CONFIG.maxDistance) {
          matchedIds.add(entry.company.id);
          results.push({
            company: entry.company,
            score: distance === 1 ? 450 : 390,
            matchType: 'cin_fuzzy',
            matchedField: 'cin',
            matchedValue: entry.company.cin,
            fuzzyScore: distance / entry.normalizedCin.length,
          });
        }
      }
    }

    // Pass 2B: Direct Damerau-Levenshtein token matching for name & old-name typos
    // Catches adjacent transpositions like "argo" -> "agro" and "fods" -> "foods"
    // that Fuse.js Bitap penalizes as 2 edits (score 0.50 on 4-letter words).
    const shouldRunFuzzy =
      normalizedQuery.length >= MIN_FUZZY_QUERY_LENGTH && !isCinLike;

    if (shouldRunFuzzy) {
      for (const entry of index) {
        if (matchedIds.has(entry.company.id)) continue;

        const nameSimilarity = scoreFuzzyTokenMatch(
          queryTokens,
          entry.nameTokens,
        );
        if (nameSimilarity !== null) {
          matchedIds.add(entry.company.id);
          results.push({
            company: entry.company,
            score: 420 * nameSimilarity,
            matchType: 'name_fuzzy',
            matchedField: 'name',
            matchedValue: entry.company.name,
            fuzzyScore: Number((1 - nameSimilarity).toFixed(3)),
          });
          continue;
        }

        let bestPrevIdx = -1;
        let bestPrevSim = 0;
        for (let i = 0; i < entry.previousNameTokens.length; i++) {
          const prevSim = scoreFuzzyTokenMatch(
            queryTokens,
            entry.previousNameTokens[i],
          );
          if (prevSim !== null && prevSim > bestPrevSim) {
            bestPrevSim = prevSim;
            bestPrevIdx = i;
          }
        }
        if (bestPrevIdx !== -1) {
          matchedIds.add(entry.company.id);
          results.push({
            company: entry.company,
            score: 360 * bestPrevSim,
            matchType: 'previous_name_fuzzy',
            matchedField: 'previousName',
            matchedValue: entry.company.previousNames[bestPrevIdx],
            fuzzyScore: Number((1 - bestPrevSim).toFixed(3)),
          });
        }
      }

      // Pass 2C: Fuse.js fallback for multi-character or non-token-aligned typos
      const fuzzyHits = fuse.search(normalizedQuery);
      for (const hit of fuzzyHits) {
        const entry = hit.item;
        if (matchedIds.has(entry.company.id)) continue;

        const fuseScore = hit.score ?? 1;
        if (fuseScore > FUSE_CONFIG.maxAllowedScore) continue;

        const matchedPrev =
          entry.normalizedPreviousNames.length > 0 &&
          hit.matches?.some((m) => m.key === 'normalizedPreviousNames') &&
          !hit.matches?.some((m) => m.key === 'normalizedName');

        const passesName = passesFuzzyQualityGate(queryTokens, entry.nameTokens);
        const prevMatchIdx = entry.previousNameTokens.findIndex((tokens) =>
          passesFuzzyQualityGate(queryTokens, tokens),
        );

        if (!passesName && prevMatchIdx === -1) continue;

        const isPreviousMatch = !passesName || (matchedPrev && prevMatchIdx !== -1);
        const baseScore = isPreviousMatch ? 360 : 420;
        const normalizedSimilarity = Math.max(0, 1 - fuseScore);

        matchedIds.add(entry.company.id);
        results.push({
          company: entry.company,
          score: baseScore * normalizedSimilarity,
          matchType: isPreviousMatch ? 'previous_name_fuzzy' : 'name_fuzzy',
          matchedField: isPreviousMatch ? 'previousName' : 'name',
          matchedValue: isPreviousMatch
            ? entry.company.previousNames[prevMatchIdx >= 0 ? prevMatchIdx : 0]
            : entry.company.name,
          fuzzyScore: fuseScore,
        });
      }
    }

    results.sort(compareResults);
    return results;
  }

  return {
    search,
    getAllAsResults: () => [...sortedAllResults],
  };
}
