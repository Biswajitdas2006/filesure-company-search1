# FileSure Company Search Platform

A production-quality, self-contained Company Search Platform built for **FileSure** over the supplied fictional dataset of **600 Indian companies**. Designed for Chartered Accountants (CAs), lawyers, business owners, and finance professionals to search accurately across current names, previous names, CINs, abbreviations, and minor spelling mistakes — and quickly distinguish similar company records.

> **Disclaimer**: This application runs entirely in the browser on the supplied fictional 600-company dataset (`companies.csv`). It has no backend, does not connect to MCA APIs, and its records are **not** official government filings.

## Table of Contents

- [Assignment Objectives](#assignment-objectives)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Architecture Overview](#architecture-overview)
- [Project Directory Structure](#project-directory-structure)
- [Search Workflow](#search-workflow)
- [Setup Prerequisites](#setup-prerequisites)
- [Installation & Local Development](#installation--local-development)
- [Testing & Code Quality](#testing--code-quality)
- [Production Build](#production-build)
- [Deployment Instructions (Vercel)](#deployment-instructions-vercel)
- [GitHub Setup Instructions](#github-setup-instructions)
- [Dataset Explanation](#dataset-explanation)
- [Search Algorithm Explanation](#search-algorithm-explanation)
- [CSV Export Explanation](#csv-export-explanation)
- [Responsive Design & Accessibility](#responsive-design--accessibility)
- [Technical Design Decisions](#technical-design-decisions)
- [Assumptions & Known Limitations](#assumptions--known-limitations)
- [Future Improvements](#future-improvements)
- [AI-Assisted Development Disclosure](#ai-assisted-development-disclosure)

## Assignment Objectives

1. Ingest and validate all 600 records from the supplied `companies.csv` without discarding valid data or inventing fields.
2. Provide fast, accurate, typo-tolerant search across current names, previous names, and CINs.
3. Make duplicate/similar company names clearly distinguishable.
4. Provide working State and Company Status filters derived from actual dataset values.
5. Support polished initial empty, no-results, filtered-out, invalid-input, long-query, and error states.
6. Provide valid UTF-8 CSV export with spreadsheet formula-injection protection.
7. Ship a responsive, accessible UI backed by automated tests, full architecture docs (HLD/LLD), and deployment configuration.

## Key Features

- **Hybrid Company Search**: Exact CIN, exact current name, exact previous name, prefix, partial CIN, substring/token, and quality-gated Fuse.js fuzzy matching.
- **Abbreviation & Punctuation Tolerance**: Matches `Pvt Ltd` ↔ `Private Limited`, ignores parentheses like `(India)`, trims whitespace, and ignores casing and CIN spaces.
- **Clear Disambiguation**: Displays CIN (with one-click copy), status badge, match-type badge, state, incorporation date, paid-up capital (Indian compact + exact INR), and former name callout.
- **Expandable Details Panel**: Reveals all 7 original dataset fields plus the structure decoded deterministically from the 21-character CIN (`U`/`L`, NIC segment, state code, incorporation year, `PTC`/`PLC`, sequence number).
- **Real Facet Filtering**: State (`10` actual states) and Company Status (`4` actual statuses) dropdowns with record counts, active filter chips, and one-click **Clear filters**.
- **Safe Highlighting**: Highlights matched substrings/tokens using React `<mark>` elements — never `dangerouslySetInnerHTML`.
- **CSV Export**: Clearly separated **Export All (600)** and **Export Filtered (N)** actions producing UTF-8 BOM RFC 4180 CSV files with OWASP formula-injection mitigation.
- **Thoughtful States & Shortcuts**: Initial empty state with clickable real-dataset sample chips and **Browse all 600 companies** mode; informative no-results and invalid-input guidance; `/` to focus search; `Escape` to clear; top-level `ErrorBoundary`.

## Technology Stack

- **Frontend**: React 19, TypeScript (strict mode), Vite 6, Tailwind CSS 4, Lucide React
- **Search**: Fuse.js 7 + native deterministic ranking & normalization
- **Testing**: Vitest 3, React Testing Library, `@testing-library/user-event`, `@testing-library/jest-dom`
- **Linting**: ESLint 9 with `typescript-eslint`, `eslint-plugin-react-hooks`, and `eslint-plugin-react-refresh`
- **Hosting Config**: Vercel (`vercel.json` with SPA rewrites and security headers)

## Architecture Overview

```mermaid
flowchart TD
    U[User] --> UI[React App - App.tsx]
    UI --> SB[SearchBar]
    UI --> SF[SearchFilters]
    UI --> EB[ExportButton]

    SB --> HOOK[useCompanySearch Hook]
    SF --> HOOK

    HOOK --> DATA[companyDataService - companies.json]
    HOOK --> SS[searchService - Hybrid Search Engine]

    SS --> VAL[validateSearchQuery]
    VAL --> NORM[normalizeSearch Utilities]
    NORM --> DET[Deterministic Matching - Tiers 1 to 5]
    NORM --> FUZZ[Fuse.js Fuzzy Matching - Tier 6 + Quality Gate]
    DET --> RANK[Deduplicated Ranked Results]
    FUZZ --> RANK

    RANK --> FILT[filterService - State & Status Filters]
    FILT --> LIST[CompanyList & CompanyCard]
    LIST --> DETL[CompanyDetails]

    EB --> CSV[csvService - Formula Guard + RFC 4180]
    CSV --> DL[Browser UTF-8 CSV Download]
```

Further documentation is available in [`docs/`](./docs/):
- [`docs/SYSTEM_ARCHITECTURE.md`](./docs/SYSTEM_ARCHITECTURE.md)
- [`docs/HIGH_LEVEL_DESIGN.md`](./docs/HIGH_LEVEL_DESIGN.md)
- [`docs/LOW_LEVEL_DESIGN.md`](./docs/LOW_LEVEL_DESIGN.md)
- [`docs/SEARCH_ALGORITHM.md`](./docs/SEARCH_ALGORITHM.md)
- [`docs/DATA_DICTIONARY.md`](./docs/DATA_DICTIONARY.md)
- [`docs/TESTING_STRATEGY.md`](./docs/TESTING_STRATEGY.md)

## Project Directory Structure

```text
filesure-company-search/
├── companies.csv                  # Original 600-company fictional CSV dataset
├── scripts/
│   └── generate-dataset.mjs       # Validates companies.csv & generates companies.json
├── public/
│   └── favicon.svg
├── src/
│   ├── components/                # Modular React UI components
│   ├── data/companies.json        # Generated normalized + raw 600-company dataset
│   ├── hooks/useCompanySearch.ts  # Search, debounce, filter & pagination hook
│   ├── services/                  # Pure data, search, filter & CSV modules
│   ├── tests/                     # Vitest + React Testing Library test suites
│   ├── types/company.ts           # Strict TypeScript interfaces
│   ├── utils/                     # Normalization, validation, formatting, constants
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── docs/                          # Architecture, HLD, LLD, search, data & test docs
├── ai-chats/README.md             # Instructions for unedited AI chat exports
├── vercel.json
├── package.json
└── README.md
```

## Search Workflow

```mermaid
sequenceDiagram
    actor User
    participant SB as SearchBar
    participant Hook as useCompanySearch
    participant SS as searchService
    participant FS as filterService
    participant UI as CompanyList

    User->>SB: Enter query
    SB->>Hook: Update query (live validation + 120ms debounce)
    Hook->>SS: search(debouncedQuery)
    SS->>SS: Normalize, deterministic match (Tiers 1–5), gated Fuse.js (Tier 6)
    SS-->>Hook: Ranked SearchResultItem[]
    Hook->>FS: applyFilters(results, state & status)
    FS-->>Hook: Filtered results
    Hook-->>UI: Paginated slice (20/page)
    UI-->>User: Render highlighted company cards
```

## Setup Prerequisites

- **Node.js**: v20+ recommended (verified on Node `v20.20.0`)
- **npm**: v10+ (verified on npm `11.1.0`)

## Installation & Local Development

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Regenerate src/data/companies.json from companies.csv
npm run data:generate

# 3. Start local Vite development server
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

## Testing & Code Quality

```bash
npm test            # Run full Vitest + React Testing Library suite once
npm run test:watch  # Run tests in watch mode
npm run typecheck   # Run strict TypeScript checking (tsc -b --noEmit)
npm run lint        # Run ESLint across src/
```

## Production Build

```bash
npm run build       # Type-checks and builds production assets into dist/
npm run preview     # Preview the built dist/ bundle locally
```

## Deployment Instructions (Vercel)

1. Push this repository to GitHub (see below).
2. Sign in to [Vercel](https://vercel.com) and click **Add New → Project**.
3. Import the GitHub repository.
4. Confirm settings (auto-detected via Vite):
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. No environment variables are required. Click **Deploy**.
6. `vercel.json` automatically configures SPA rewrites and security headers.

## GitHub Setup Instructions

```bash
git init
git add .
git commit -m "feat: build FileSure company search platform"
git branch -M main
git remote add origin https://github.com/<your-username>/filesure-company-search.git
git push -u origin main
```

Before sharing the repository link, make sure you have added your **unedited** AI conversation exports to `ai-chats/` (see [`ai-chats/README.md`](./ai-chats/README.md)).

## Dataset Explanation

`companies.csv` contains **600 unique fictional Indian companies** with 7 columns:
`company_number`, `name`, `old_name`, `state`, `incorporated`, `status`, and `paid_up_capital_inr`.

Notable dataset characteristics discovered during inspection:
- `600` unique valid 21-character CINs (`U` unlisted; `506` `PTC`, `94` `PLC`).
- `424` distinct current names (`132` names shared by 2–5 companies).
- `90` companies have a previous name (`old_name`), of which `35` use `Pvt Ltd` abbreviations and `30` match another company's current name.
- `10` states, `4` statuses (`Active`: 339, `Amalgamated`: 91, `Strike Off`: 85, `Under Liquidation`: 85).
- Incorporation dates span `1985-01-05` to `2024-12-17`; paid-up capital spans `₹2,00,000` to `₹4,99,00,000`.

See [`docs/DATA_DICTIONARY.md`](./docs/DATA_DICTIONARY.md) for field-level rules.

## Search Algorithm Explanation

In simple terms, search runs in **two passes**:
1. **Exact & structured pass** checks exact CIN → exact current name → exact previous name → prefix matches → partial CIN / substring / multi-word prefix matches. Text is normalized first so casing, `(India)` parentheses, extra spaces, and `Pvt Ltd` vs `Private Limited` never hide valid hits.
2. **Fuzzy typo pass** handles both near-complete CIN typos (19–23 chars within Damerau-Levenshtein distance `≤ 2`, catching wrong digits, `O`/`0`, missing/extra characters, and transpositions like `BW` ↔ `WB`) and name/old-name typos via Fuse.js (`<= 0.45` with `ignoreFieldNorm: true`) gated by Damerau-Levenshtein token distance so `Chandka Textles` → `Chandika Textiles` and `quillon argo` → `Quillon Agro` match while unrelated words return zero results.

See [`docs/SEARCH_ALGORITHM.md`](./docs/SEARCH_ALGORITHM.md) for full details and thresholds.

## CSV Export Explanation

- **Export All (600)** downloads every original record verbatim.
- **Export Filtered (N)** appears when searching or filtering narrows results below 600.
- Uses UTF-8 with BOM (`\uFEFF`) for Excel compatibility, CRLF row endings, full RFC 4180 quoting, and OWASP formula-injection neutralization (`'`, applied to values starting with `=`, `+`, `-`, `@`, `\t`, or `\r`).

## Responsive Design & Accessibility

- Fluid responsive layout tested structurally across desktop, tablet, and mobile viewports (no fixed-width tables that overflow horizontally; CINs and names wrap cleanly).
- Semantic landmarks, explicit `<label>` elements, keyboard shortcuts (`/` focuses search, `Escape` clears), visible `:focus-visible` outlines, `aria-expanded` / `aria-controls` on details panels, and `aria-live` status updates.

## Technical Design Decisions

- **No backend**: A 600-record static JSON bundle loads instantaneously and eliminates unnecessary infrastructure and latency.
- **Preserve `raw` CSV records**: Storing original CSV strings alongside normalized typed fields guarantees lossless exports.
- **No external CDN fonts**: Uses a crisp system UI font stack to eliminate unnecessary third-party network requests.
- **Pagination (`20` per page)**: Keeps DOM node count small and smooth even when browsing all 600 records on mobile.
- **Secondary Levenshtein gate on Fuse.js**: Prevents Fuse.js from leaking noisy weak matches for unrelated queries.

## Assumptions & Known Limitations

- Designed specifically for client-side search over the supplied 600-record fictional dataset.
- Search state and filters are not persisted in `localStorage` or URL query parameters.
- Phonetic/severe typos beyond edit distance 2 may not match.
- This project contains fictional demonstration data only and does not replace official MCA portals.

## Future Improvements

- URL query-parameter sync (`?q=...&state=...&status=...`) for shareable search links.
- Optional sorting controls (by incorporation date or paid-up capital).
- Server-side or Web Worker search indexing if dataset size grows into hundreds of thousands of records.
- Playwright cross-browser end-to-end tests in CI.

## AI-Assisted Development Disclosure

AI-assisted development was used to plan architecture, implement components/services/tests, and draft documentation. All generated code, dataset statistics, test suites, lint checks, and production builds were reviewed and verified locally. Complete, unedited AI conversation exports must be placed in [`ai-chats/`](./ai-chats/README.md) by the author before final submission.
