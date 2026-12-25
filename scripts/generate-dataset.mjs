import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const INPUT_CSV = path.join(ROOT, 'companies.csv');
const OUTPUT_JSON = path.join(ROOT, 'src', 'data', 'companies.json');

const EXPECTED_HEADERS = [
  'company_number',
  'name',
  'old_name',
  'state',
  'incorporated',
  'status',
  'paid_up_capital_inr',
];

const CIN_PATTERN = /^[UL]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;

/**
 * RFC 4180 compliant CSV parser handling quoted fields, escaped quotes,
 * embedded commas, and CRLF/LF line breaks.
 */
function parseCsv(text) {
  const cleanText = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i++) {
    const ch = cleanText[i];

    if (inQuotes) {
      if (ch === '"') {
        if (cleanText[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (cleanText[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

function isValidIsoDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function run() {
  if (!fs.existsSync(INPUT_CSV)) {
    throw new Error(`Input dataset not found at ${INPUT_CSV}`);
  }

  const rawText = fs.readFileSync(INPUT_CSV, 'utf8');
  const rows = parseCsv(rawText);

  if (rows.length < 2) {
    throw new Error('Dataset CSV does not contain any data rows.');
  }

  const headers = rows[0];
  if (
    headers.length !== EXPECTED_HEADERS.length ||
    !EXPECTED_HEADERS.every((h, idx) => headers[idx] === h)
  ) {
    throw new Error(
      `Unexpected CSV headers: ${JSON.stringify(headers)}. Expected: ${JSON.stringify(EXPECTED_HEADERS)}`,
    );
  }

  const seenCins = new Set();
  const records = [];

  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row.length === 1 && row[0] === '') continue;

    if (row.length !== headers.length) {
      throw new Error(`Row ${i + 1} has ${row.length} columns; expected ${headers.length}.`);
    }

    const raw = {
      company_number: row[0],
      name: row[1],
      old_name: row[2],
      state: row[3],
      incorporated: row[4],
      status: row[5],
      paid_up_capital_inr: row[6],
    };

    const cin = raw.company_number.trim();
    if (!CIN_PATTERN.test(cin)) {
      throw new Error(`Row ${i + 1}: malformed CIN "${raw.company_number}".`);
    }
    if (seenCins.has(cin)) {
      throw new Error(`Row ${i + 1}: duplicate CIN "${cin}".`);
    }
    seenCins.add(cin);

    if (!raw.name.trim()) {
      throw new Error(`Row ${i + 1}: empty company name for CIN "${cin}".`);
    }
    if (!raw.state.trim()) {
      throw new Error(`Row ${i + 1}: empty state for CIN "${cin}".`);
    }
    if (!raw.status.trim()) {
      throw new Error(`Row ${i + 1}: empty status for CIN "${cin}".`);
    }
    if (!isValidIsoDate(raw.incorporated.trim())) {
      throw new Error(`Row ${i + 1}: invalid incorporation date "${raw.incorporated}".`);
    }
    if (!/^\d+$/.test(raw.paid_up_capital_inr.trim())) {
      throw new Error(
        `Row ${i + 1}: invalid paid_up_capital_inr "${raw.paid_up_capital_inr}".`,
      );
    }

    const oldNameTrimmed = raw.old_name.trim();

    records.push({
      id: cin,
      cin,
      name: raw.name.trim(),
      previousNames: oldNameTrimmed ? [oldNameTrimmed] : [],
      state: raw.state.trim(),
      incorporated: raw.incorporated.trim(),
      status: raw.status.trim(),
      paidUpCapitalInr: Number(raw.paid_up_capital_inr.trim()),
      raw,
    });
  }

  fs.mkdirSync(path.dirname(OUTPUT_JSON), { recursive: true });
  fs.writeFileSync(OUTPUT_JSON, `${JSON.stringify(records, null, 2)}\n`, 'utf8');

  console.log(
    `Generated ${OUTPUT_JSON} with ${records.length} validated company records (${seenCins.size} unique CINs).`,
  );
}

run();
