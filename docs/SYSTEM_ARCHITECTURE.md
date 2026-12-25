# System Architecture — FileSure Company Search Platform

## 1. Overview

FileSure Company Search Platform is a self-contained, client-side web application built with React 19, TypeScript (strict mode), Vite, Tailwind CSS, and Fuse.js. It provides fast, typo-tolerant search, multi-facet filtering, record inspection, and RFC 4180 CSV export over the supplied fictional dataset of 600 Indian companies (`companies.csv` → `src/data/companies.json`).

No backend server, database, authentication layer, or external API is required or introduced. All search indexing, normalization, filtering, and CSV generation execute synchronously inside the browser over the locally bundled dataset.

## 2. System Architecture Diagram

```mermaid
flowchart TD
    U[User] --> UI[React Application - App.tsx]
    UI --> SB[SearchBar + Query Validation]
    UI --> SF[SearchFilters - State & Status]
    UI --> EB[ExportButton]

    SB --> HOOK[useCompanySearch Hook]
    SF --> HOOK

    HOOK --> DATA[companyDataService - companies.json]
    HOOK --> SS[searchService - Hybrid Search Engine]

    SS --> VAL[validateSearchQuery]
    VAL --> NORM[normalizeSearch Utilities]
    NORM --> DET[Deterministic Matcher - Tiers 1 to 5]
    NORM --> FUZZ[Fuse.js Fuzzy Matcher - Tier 6 + Quality Gate]
    DET --> RANK[Deduplicated Ranked Results]
    FUZZ --> RANK

    RANK --> FILT[filterService - applyFilters]
    FILT --> LIST[CompanyList & CompanyCard]
    LIST --> DETL[CompanyDetails + CIN Structure Decoder]

    EB --> CSV[csvService - Formula Guard + RFC 4180 Escaping]
    CSV --> DL[Browser UTF-8 CSV Download]
```

## 3. Frontend Architecture

The application follows a strict separation of concerns across four layers:

- **Presentation Layer (`src/components/`)**: Stateless and minimally stateful React components responsible for rendering, accessibility, keyboard shortcuts, and visual hierarchy. Wrapped in a top-level `ErrorBoundary`.
- **State Orchestration Layer (`src/hooks/useCompanySearch.ts`)**: Owns search query state, debouncing (120 ms), active filters, browse-all mode, and pagination (`20` results per page). Memoizes the search engine index, dataset stats, and filter options once per session.
- **Domain Service Layer (`src/services/`)**: Framework-agnostic TypeScript modules encapsulating data loading, hybrid search indexing and ranking, filtering, and CSV serialization/download.
- **Utility & Type Layer (`src/utils/`, `src/types/`)**: Shared strict TypeScript interfaces, query normalization, abbreviation expansion, validation, safe highlighting segmentation, currency/date formatting, and deterministic CIN parsing.

## 4. Data Flow

1. **Build-time Data Pipeline**: `scripts/generate-dataset.mjs` parses `companies.csv` using an RFC 4180 parser, validates all 600 records (headers, column counts, 21-char CIN format, uniqueness, dates, paid-up capital), and writes `src/data/companies.json` while retaining the exact `raw` CSV object per record.
2. **Runtime Initialization**: `companyDataService.ts` imports `companies.json` statically. `useCompanySearch` computes `DatasetStats`, sorted `stateOptions`, sorted `statusOptions`, and builds the Fuse.js + deterministic search index once via `useMemo`.
3. **Search & Filter Execution**: Typing updates `query` immediately (for responsive input and live length/invalid-character warnings) and updates `debouncedQuery` after 120 ms (clearing is instantaneous). `searchEngine.search()` returns ranked `SearchResultItem[]`, which `applyFilters()` narrows by State and Status while preserving rank order.
4. **Pagination & Inspection**: `CompanyList` displays 20 records per page. Clicking **View details** toggles `CompanyDetails`, showing all 7 dataset fields and the structure decoded deterministically from the 21-character CIN.
5. **CSV Export**: `ExportButton` delegates to `csvService.ts`, exporting either all 600 records or the currently filtered subset using each record's original `raw` fields, guarded against spreadsheet formula injection.

## 5. Technology Choices

| Concern | Choice | Rationale |
| --- | --- | --- |
| UI Framework | React 19 | Modern component model, predictable rendering, broad familiarity |
| Language | TypeScript (strict) | Compile-time guarantees across search, CSV, and data contracts |
| Build Tool | Vite 6 | Fast HMR, native ESM, clean static bundle output |
| Styling | Tailwind CSS 4 | Utility-first styling, tiny CSS payload, consistent design tokens |
| Icons | Lucide React | Crisp, accessible, tree-shakable vector icons |
| Fuzzy Search | Fuse.js 7 | Lightweight, zero-dependency fuzzy matching suitable for 600 records |
| Testing | Vitest + React Testing Library | Native Vite integration, fast DOM & unit tests |

## 6. Deployment Architecture

Because the entire dataset is bundled statically, deployment produces pure static assets (`dist/`) served over a CDN (e.g., Vercel or Netlify). `vercel.json` configures SPA rewrites and security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`). No external CDN fonts, API endpoints, or runtime environment variables are used.

## 7. Design Assumptions & System Limitations

- **Single-bundle local dataset**: Ideal for 600 records (~190 KB JSON before gzip). Scaling past ~50,000–100,000 records would warrant a server-side search index (e.g., PostgreSQL FTS, Typesense, or Meilisearch) or Web Worker indexing.
- **No persistence across reloads**: Search queries and filters live in React state only.
- **Single previous name per record**: The supplied CSV stores one `old_name` column per company; the normalized `Company.previousNames: string[]` model already accommodates multiple former names if future datasets add them.
- **Fictional dataset**: All 600 records are fictional demonstration data and are not connected to official MCA services.
