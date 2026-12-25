# Testing Strategy — FileSure Company Search Platform

## 1. Test Stack

- **Unit & Integration Tests**: Vitest 3 (`jsdom` environment)
- **Component & User-Flow Tests**: React Testing Library + `@testing-library/user-event` + `@testing-library/jest-dom`
- **Static Quality**: ESLint (`npm run lint`)
- **Production Bundle Verification**: `npm run build` (`vite build`)

## 2. Test Coverage Matrix

| Suite File | Scope | Scenarios Covered |
| --- | --- | --- |
| `src/tests/dataset.test.js` | Data Integrity | 600 record count, CIN regex & uniqueness, required fields, ISO dates, positive numeric capital, 90 records with `old_name` / 510 empty, `raw` fidelity, exact state/status/stats counts |
| `src/tests/searchService.test.js` | Hybrid Search | Exact CIN, CIN with spaces/lowercase, exact duplicate names (`Manthan Logistics Private Limited` ×5), previous name (`Everline Foods Pvt Ltd`), current vs. previous ranking (`Udayan Healthcare Limited`), abbreviation expansion (`Pvt Ltd` ↔ `Private Limited`), punctuation normalization (`Girnar Infra India Limited`), prefix, partial CIN, typo tolerance (`Chandka Textles`), empty/symbol/unmatched rejection, very long query safety |
| `src/tests/filterService.test.js` | Filtering | No filters, State filter, Status filter, combined filters preserving search rank order, zero results after filtering |
| `src/tests/csvService.test.js` | CSV Export | All 600 rows, exact headers, UTF-8 BOM, filtered subset, previous names, comma/quote/newline/Unicode escaping, formula injection neutralization (`=`, `+`, `-`, `@`, `\t`, `\r`), filename formatting |
| `src/tests/App.test.jsx` | UI Integration | Initial empty state & real stats, sample query chip search & details drawer, combined State/Status filters + Clear Filters, unmatched no-results + Reset, invalid symbol-only input, >120 char warning, keyboard shortcuts (`/` & `Escape`), Browse All 600 & pagination, CSV download trigger |

## 3. Running Tests

```bash
npm test         # Run full Vitest suite once
npm run test:watch  # Watch mode during development
npm run lint        # ESLint check
npm run build       # Production Vite bundle
```

## 4. Browser Verification Scope

Where a browser is available, verify manually or via automated browser checks:
- Desktop (`1280×720+`) and mobile (`390×844`) viewports with zero horizontal overflow.
- Search bar usability, filter dropdown interaction, card wrapping, pagination, and expandable details.
- Zero console errors or unhandled promise rejections.
- Downloaded CSV opens cleanly in Microsoft Excel, LibreOffice Calc, or Google Sheets.
