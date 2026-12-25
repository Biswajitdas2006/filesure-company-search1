# Low-Level Design (LLD) — FileSure Company Search Platform

## 1. Folder Structure

```text
filesure-company-search/
├── companies.csv                  # Original 600-record fictional dataset
├── scripts/
│   └── generate-dataset.mjs       # RFC 4180 CSV parser, validator & JSON generator
├── public/
│   └── favicon.svg                # FileSure brand icon
├── src/
│   ├── components/
│   │   ├── Header.jsx             # Branding + record count pill
│   │   ├── SearchBar.jsx          # Search input, / focus, Esc clear, validation UI
│   │   ├── DatasetOverview.jsx    # 4 dataset metrics derived from actual records
│   │   ├── SearchFilters.jsx      # State & Status dropdowns + clear filters
│   │   ├── ExportButton.jsx       # Export All (600) & Export Filtered (N)
│   │   ├── HighlightedText.jsx    # Safe React <mark> match highlighter
│   │   ├── CompanyCard.jsx        # Record card with CIN copy & status/match badges
│   │   ├── CompanyDetails.jsx     # Expandable raw record + CIN structure panel
│   │   ├── CompanyList.jsx        # Result count, active filter chips, pagination
│   │   ├── EmptyState.jsx         # Initial state with sample queries & browse-all
│   │   ├── NoResults.jsx          # Invalid / filtered-out / unmatched states
│   │   ├── ErrorBoundary.jsx      # Top-level runtime error boundary
│   │   └── Footer.jsx             # Branding & fictional-dataset disclaimer
│   ├── data/
│   │   └── companies.json         # Generated normalized + raw dataset (600 records)
│   ├── hooks/
│   │   └── useCompanySearch.js    # Debounced query, filters, pagination orchestration
│   ├── services/
│   │   ├── companyDataService.js  # Dataset access, filter option counts, stats
│   │   ├── searchService.js       # Hybrid deterministic + Fuse.js search engine
│   │   ├── filterService.js       # State & Status filtering predicates
│   │   └── csvService.js          # Formula-safe RFC 4180 CSV generation & download
│   ├── utils/
│   │   ├── constants.js           # Thresholds, labels, status styles, sample queries
│   │   ├── normalizeSearch.js     # Text/CIN normalization, abbreviations, highlights
│   │   ├── validation.js          # Control-char stripping, invalid & length guards
│   │   └── formatters.js          # Indian currency, UTC dates, CIN decoder
│   ├── tests/
│   │   ├── setup.js               # Testing Library setup
│   │   ├── dataset.test.js        # Dataset integrity & counts
│   │   ├── searchService.test.js  # Hybrid search & ranking tests
│   │   ├── filterService.test.js  # Filter combination tests
│   │   ├── csvService.test.js     # Escaping, UTF-8, & formula-injection tests
│   │   └── App.test.jsx           # End-to-end UI interaction tests
│   ├── App.jsx                    # Top-level layout composition
│   ├── main.jsx                   # React root + ErrorBoundary
│   └── index.css                  # Tailwind CSS v4 + FileSure theme tokens
├── docs/                          # Architecture, HLD, LLD, search, data & test docs
├── ai-chats/README.md             # Guide for unedited AI chat export submission
├── vercel.json                    # SPA rewrites & security headers
└── package.json                   # Scripts & dependencies
```

## 2. Core Data Structures

- `RawCompanyRecord`: Exact 7 string columns matching `companies.csv`.
- `Company`: Normalized record (`id`, `cin`, `name`, `previousNames`, `state`, `incorporated`, `status`, `paidUpCapitalInr`, `raw`).
- `MatchType`: Union of 13 match classifications (`cin_exact`, `name_exact`, `previous_name_exact`, `name_prefix`, `previous_name_prefix`, `cin_partial`, `name_substring`, `name_tokens`, `previous_name_substring`, `previous_name_tokens`, `cin_fuzzy`, `name_fuzzy`, `previous_name_fuzzy`).
- `SearchResultItem`: `{ company, score, matchType, matchedField, matchedValue, fuzzyScore? }`.
- `SearchFilters`: `{ state: string; status: string }`.
- `QueryValidationResult`: `{ rawQuery, trimmedQuery, effectiveQuery, isEmpty, isTooLong, isInvalid, warningMessage }`.
- `CinMetadata`: Decoded 21-char CIN segments (`listingCode`, `listingLabel`, `industryCode`, `stateCode`, `incorporationYear`, `companyClassCode`, `companyClassLabel`, `registrationNumber`).

## 3. Search Workflow Sequence Diagram

```mermaid
sequenceDiagram
    actor User
    participant SB as SearchBar
    participant Hook as useCompanySearch
    participant Val as validateSearchQuery
    participant Engine as searchService
    participant Filter as filterService
    participant List as CompanyList

    User->>SB: Type query (e.g. "Everline Foods Pvt Ltd")
    SB->>Hook: setQuery(value)
    Hook->>Val: Live validation (warning / length)
    Note over Hook: Debounce 120ms (instant on clear)
    Hook->>Engine: search(debouncedQuery)
    Engine->>Val: validateSearchQuery(rawQuery)
    Engine->>Engine: normalizeCompanyName / normalizeCin
    Engine->>Engine: Pass 1: Deterministic match (Tiers 1–5)
    Engine->>Engine: Pass 2: Fuse.js + Levenshtein quality gate (Tier 6)
    Engine->>Engine: Sort by score DESC, name ASC, cin ASC
    Engine-->>Hook: SearchResultItem[]
    Hook->>Filter: applyFilters(results, filters)
    Filter-->>Hook: Filtered SearchResultItem[]
    Hook-->>List: Paginated slice (20 items)
    List-->>User: Render highlighted CompanyCards
```

## 4. Key Function Signatures

| Module | Function | Signature | Purpose |
| --- | --- | --- | --- |
| `companyDataService.js` | `getAllCompanies` | `() => Company[]` | Returns all 600 normalized records |
| `companyDataService.js` | `getStateOptions` | `(companies?) => FilterOption[]` | Sorted distinct states with counts |
| `companyDataService.js` | `getStatusOptions` | `(companies?) => FilterOption[]` | Distinct statuses sorted by count desc |
| `companyDataService.js` | `getDatasetStats` | `(companies?) => DatasetStats` | Aggregates actual directory stats |
| `validation.js` | `validateSearchQuery` | `(rawQuery) => QueryValidationResult` | Strips control chars, guards invalid & >120-char queries |
| `normalizeSearch.js` | `normalizeCompanyName` | `(value) => string` | Lowercases, strips punctuation, expands abbreviations |
| `normalizeSearch.js` | `normalizeCin` | `(value) => string` | Uppercase alphanumeric string for CIN matching |
| `normalizeSearch.js` | `getHighlightSegments` | `(text, query) => HighlightSegment[]` | Produces safe `<mark>` highlight ranges |
| `searchService.js` | `createCompanySearchEngine` | `(companies) => CompanySearchEngine` | Builds pre-normalized index + Fuse.js instance |
| `filterService.js` | `applyFilters` | `(results, filters) => SearchResultItem[]` | Applies state & status filters while preserving order |
| `csvService.js` | `neutralizeCsvFormula` | `(value) => string` | Prefixes formula triggers (`=`, `+`, `-`, `@`, `\t`, `\r`) with `'` |
| `csvService.js` | `escapeCsvCell` | `(value) => string` | Neutralizes formulas and applies RFC 4180 quoting |
| `csvService.js` | `generateCompaniesCsv` | `(companies, options?) => string` | Builds UTF-8 CSV with CRLF rows and optional BOM |
| `csvService.js` | `downloadCompaniesCsv` | `(companies, scope) => { filename, count }` | Triggers browser download & revokes Blob URL |
| `formatters.js` | `decodeCinMetadata` | `(cin) => CinMetadata \| null` | Parses 21-char Indian CIN segments |

## 5. State Management

All UI state resides in `useCompanySearch`:
- `query`: Controlled input string for `SearchBar`.
- `debouncedQuery`: Settled string driving `searchEngine.search()`.
- `filters`: `{ state, status }` defaulting to `ALL_FILTER_VALUE` (`'ALL'`).
- `isBrowsingAll`: Enables viewing all 600 paginated records without typing a query.
- `currentPage`: Active page index (reset to `1` whenever query or filter changes).

Component-local ephemeral state is intentionally minimal:
- `CompanyList.expandedId`: Tracks the single currently expanded company details card.
- `CompanyCard.copied`: Brief confirmation icon state after copying a CIN.
- `ExportButton.downloadedScope`: Brief confirmation state after triggering CSV download.

## 6. Testing Approach

Tests reside in `src/tests/` and run with Vitest in a `jsdom` environment. Each layer is validated independently (dataset integrity, search ranking, filtering, CSV escaping/formula protection) and together via `App.test.jsx` simulating real user interactions with `@testing-library/user-event`.
