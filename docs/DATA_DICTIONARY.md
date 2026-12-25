# Data Dictionary — `companies.csv`

This document describes every actual field in the supplied 600-company fictional dataset (`companies.csv`, transformed losslessly into `src/data/companies.json`). No fictional or external fields have been added.

## Dataset Summary

- **Total records**: `600` (all unique CINs, 0 malformed rows)
- **Unique current names**: `424` (`132` names shared by 2–5 distinct companies)
- **Records with previous name (`old_name`)**: `90` (`510` empty; `35` use `Pvt Ltd` abbreviations; `30` match another company's current name)
- **Distinct states**: `10` (Delhi, Gujarat, Karnataka, Kerala, Maharashtra, Rajasthan, Tamil Nadu, Telangana, Uttar Pradesh, West Bengal)
- **Distinct statuses**: `4` (Active: 339, Amalgamated: 91, Strike Off: 85, Under Liquidation: 85)
- **Incorporation date range**: `1985-01-05` to `2024-12-17`
- **Paid-up capital range**: `₹2,00,000` (`200000`) to `₹4,99,00,000` (`49900000`)
- **CIN classification**: All `600` start with `U` (Unlisted); `506` are `PTC` (Private Limited) and `94` are `PLC` (Public Limited).

## Field Definitions

| CSV Column | Normalized Property | Type | Required | Example | Validation Rules |
| --- | --- | --- | --- | --- | --- |
| `company_number` | `cin` (and `id`) | `string` | Yes | `U91543WB1991PTC100411` | Must be unique across dataset; must match `/^[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/` |
| `name` | `name` | `string` | Yes | `Quillon Agro India Private Limited` | Non-empty trimmed string |
| `old_name` | `previousNames` | `string[]` (from nullable CSV string) | No | `Everline Foods Pvt Ltd` | Empty string maps to `[]`; non-empty string maps to `[old_name]` |
| `state` | `state` | `string` | Yes | `West Bengal` | Non-empty trimmed string; matches CIN 2-letter state code |
| `incorporated` | `incorporated` | `string` (ISO date) | Yes | `1991-10-04` | Strict calendar-valid `YYYY-MM-DD` |
| `status` | `status` | `string` | Yes | `Active` | Non-empty trimmed string |
| `paid_up_capital_inr` | `paidUpCapitalInr` | `number` (integer INR) | Yes | `47400000` | Digits only (`/^\d+$/`) parsed to JS integer |
| *(all 7 columns)* | `raw` | `RawCompanyRecord` | Yes | `{ company_number, ... }` | Exact source CSV strings preserved for lossless CSV export |

## Derived CIN Structure (Display Only)

When a user expands **View details** on a company card, `decodeCinMetadata()` parses the existing 21-character `company_number` deterministically into standard CIN segments:

| Position | Example (`U91543WB1991PTC100411`) | Meaning |
| --- | --- | --- |
| 1 | `U` | Listing status (`U` = Unlisted, `L` = Listed) |
| 2–6 | `91543` | Industry / NIC segment code |
| 7–8 | `WB` | State code |
| 9–12 | `1991` | Incorporation year |
| 13–15 | `PTC` | Entity class (`PTC` = Private Limited, `PLC` = Public Limited) |
| 16–21 | `100411` | Sequential registration number |
