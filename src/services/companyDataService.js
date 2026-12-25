import companiesJson from '../data/companies.json';

const ALL_COMPANIES = companiesJson;

/**
 * Returns all normalized company records from the bundled 600-company dataset.
 */
export function getAllCompanies() {
  return ALL_COMPANIES;
}

/**
 * Extracts unique state options sorted alphabetically with exact record counts.
 */
export function getStateOptions(companies = ALL_COMPANIES) {
  const counts = new Map();
  for (const company of companies) {
    counts.set(company.state, (counts.get(company.state) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => a.value.localeCompare(b.value));
}

/**
 * Extracts unique status options sorted by record count (descending) then name.
 */
export function getStatusOptions(companies = ALL_COMPANIES) {
  const counts = new Map();
  for (const company of companies) {
    counts.set(company.status, (counts.get(company.status) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

/**
 * Calculates summary statistics strictly from the actual dataset records.
 */
export function getDatasetStats(companies = ALL_COMPANIES) {
  const states = new Set();
  const nameCounts = new Map();
  let activeCompanies = 0;
  let companiesWithPreviousName = 0;
  let totalPaidUpCapitalInr = 0;
  let earliestYear = Infinity;
  let latestYear = -Infinity;

  for (const company of companies) {
    states.add(company.state);
    nameCounts.set(company.name, (nameCounts.get(company.name) ?? 0) + 1);
    if (company.status === 'Active') activeCompanies++;
    if (company.previousNames.length > 0) companiesWithPreviousName++;
    totalPaidUpCapitalInr += company.paidUpCapitalInr;

    const year = Number(company.incorporated.slice(0, 4));
    if (!Number.isNaN(year)) {
      if (year < earliestYear) earliestYear = year;
      if (year > latestYear) latestYear = year;
    }
  }

  let sharedNameGroupCount = 0;
  for (const count of nameCounts.values()) {
    if (count > 1) sharedNameGroupCount++;
  }

  return {
    totalCompanies: companies.length,
    activeCompanies,
    companiesWithPreviousName,
    stateCount: states.size,
    distinctNameCount: nameCounts.size,
    sharedNameGroupCount,
    totalPaidUpCapitalInr,
    earliestIncorporationYear: earliestYear === Infinity ? 0 : earliestYear,
    latestIncorporationYear: latestYear === -Infinity ? 0 : latestYear,
  };
}
