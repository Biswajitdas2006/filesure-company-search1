# Search Algorithm — FileSure Company Search Platform

## 1. Why a Hybrid Search Approach?

Pure exact matching fails when users abbreviate (`Pvt Ltd` vs `Private Limited`), omit punctuation (`Girnar Infra India` vs `Girnar Infra (India) Limited`), or make minor spelling mistakes (`Chandka Textles`). Conversely, pure fuzzy matching often ranks weak partial typos above exact matches or returns noisy unrelated companies for random strings.

FileSure combines **deterministic tiered matching** (for precision and predictable ranking) with **quality-gated Fuse.js fuzzy matching** (for typo tolerance).

## 2. Query Validation (`src/utils/validation.js`)

1. Strips invisible Unicode control/format characters (`[\p{Cc}\p{Cf}]`).
2. Trims leading and trailing whitespace.
3. Empty input → returns empty results (UI renders `EmptyState` or browses all if filters/browse mode are active).
4. Symbol-only input (no `[a-z0-9]` characters, e.g., `!!!@@@`) → marked `isInvalid: true`, skipping search and displaying helpful guidance.
5. Long input (`> 120` characters) → displays an inline warning and slices `effectiveQuery` to the first 120 characters so fuzzy scoring stays fast and safe.

## 3. Query & Field Normalization (`src/utils/normalizeSearch.js`)

Every company's current name, previous name(s), and CIN are normalized **once** when the search engine is initialized:

- **Company Name Normalization (`normalizeCompanyName`)**:
  - Lowercases text.
  - Replaces punctuation (such as `(` and `)` in `Girnar Infra (India) Limited`) with spaces and collapses repeated whitespace.
  - Expands common Indian corporate abbreviations on whole-word boundaries (`pvt` → `private`, `ltd` → `limited`, `co` → `company`, `corp` → `corporation`, `ind` → `india`, `intl` → `international`, `mfg` → `manufacturing`, `engg`/`eng` → `engineering`, `tech` → `technologies`, `svcs` → `services`).
  - *Why this matters in this dataset*: 35 of the 90 `old_name` entries use `Pvt Ltd` (e.g., `Everline Foods Pvt Ltd`), whereas all 600 current `name` entries use `Private Limited` or `Limited`.
- **CIN Normalization (`normalizeCin`)**:
  - Uppercases and strips all non-alphanumeric characters so `u91543 wb 1991 ptc 100411` matches `U91543WB1991PTC100411`.

## 4. Ranking Hierarchy (6 Tiers)

Results are deduplicated by `company.id` (CIN) — each company receives its highest-priority matching tier. Ties break deterministically by `name ASC`, then `cin ASC`.

| Priority | Match Type | Score Range | Condition |
| --- | --- | --- | --- |
| 1 | `cin_exact` | `1000` | Compact CIN equals compact query |
| 2 | `name_exact` | `900` | Normalized current name equals normalized query |
| 3 | `previous_name_exact` | `800` | Normalized `old_name` equals normalized query |
| 4 | `name_prefix` / `previous_name_prefix` | `700–760` | Normalized name starts with normalized query (current ranked above previous) |
| 5 | `cin_partial` / `name_substring` / `name_tokens` / `previous_name_substring` / `previous_name_tokens` | `520–675` | Partial CIN (length ≥ 4, CIN-like query), substring match, or multi-token word-prefix match |
| 6A | `cin_fuzzy` | `390–450` | Near-complete CIN (19–23 chars) within Damerau-Levenshtein distance `≤ 2` (`450` for distance 1, `390` for distance 2) |
| 6B | `name_fuzzy` / `previous_name_fuzzy` | `0–420` | Direct Damerau-Levenshtein token match (catching short-word transpositions like `argo` → `agro`) plus Fuse.js fallback gated by score threshold and token quality gate |

## 5. Fuse.js Configuration & Weak-Match Suppression

```js
const FUSE_CONFIG = {
  threshold: 0.38,
  distance: 120,
  minMatchCharLength: 2,
  ignoreLocation: true,
  ignoreFieldNorm: true,
  includeScore: true,
  maxAllowedScore: 0.45,
};
```

Fuzzy name search runs **only** when:
- Normalized query length is at least `3` characters (prevents noisy 1–2 char fuzzy results).
- The query does not look like a CIN (`looksLikeCinQuery` is false).

Fuzzy company-number (CIN) search runs separately via Damerau-Levenshtein distance when:
- `looksLikeCinQuery` is true and compact length is `19–23` characters (within ±2 of a 21-char CIN).
- Edit distance is `1` or `2`, handling wrong digits, `O`/`0` confusions, missing/extra characters, and adjacent transpositions (`BW` ↔ `WB`).

Every Fuse.js name candidate must pass **two quality gates**:
1. `fuseScore <= 0.45` (with `ignoreFieldNorm: true` so full corporate suffixes like `"Private Limited"` do not unfairly penalize shorter typo queries).
2. **Bounded Damerau-Levenshtein token gate (`passesFuzzyQualityGate`)**: For each meaningful query token (length ≥ 2), at least one target token must match as a prefix or within edit distance `≤ 2` (for tokens of length ≥ 6) or `≤ 1` (for tokens of length 4–5). For 1–2 word queries, all tokens must pass; for 3+ word queries, at least 67% must pass.

This rejects unrelated queries such as `"microsoft corporation"` or `"zzzzqqqqxxxx999"` while retaining genuine typos such as `"Chandka Textles"`.

## 6. Realistic Examples From This Dataset

| Query | Expected Top Match | Match Tier |
| --- | --- | --- |
| `U91543WB1991PTC100411` | `Quillon Agro India Private Limited` | `cin_exact` |
| `  u91543 wb 1991 ptc 100411 ` | `Quillon Agro India Private Limited` | `cin_exact` |
| `Manthan Logistics Private Limited` | All 5 companies sharing that exact name (distinguished by CIN/state/status/date) | `name_exact` |
| `Everline Foods Pvt Ltd` | `Quillon Agro India Private Limited` (formerly `Everline Foods Pvt Ltd`) | `previous_name_exact` |
| `Udayan Healthcare Limited` | `U42279DL2015PLC104384` ranked ahead of `U86586MH2014PLC102740` (formerly `Udayan Healthcare Limited`) | `name_exact` before `previous_name_exact` |
| `Girnar Infra India Limited` | `Girnar Infra (India) Limited` | `name_exact` |
| `Chandka Textles` | `Chandika Textiles` companies | `name_fuzzy` |
| `U91543WB1991PTC1O0411` / `U91543BW1991PTC100411` | `Quillon Agro India Private Limited` | `cin_fuzzy` |
| `ptc100411` | `Quillon Agro India Private Limited` | `cin_partial` |

## 7. Filter Interaction

State and Company Status filters run **after** ranking (`applyFilters`), so matching order is always preserved regardless of active filters. When a search query is empty but a filter is selected, all records matching the filter are listed alphabetically by name and CIN.

## 8. Known Limitations of Fuzzy Search

- Severe multi-character typos or phonetic substitutions beyond edit distance 2 (e.g., `"Zefirus"` for `"Zephyrus"` if multiple tokens differ) may not match.
- Abbreviations not present in `ABBREVIATION_MAP` rely on exact token prefix or fuzzy matching.
- Fuzzy CIN matching intentionally requires a near-complete company number (19–23 characters, edit distance `≤ 2`) so short random numeric strings do not match unrelated entities.
