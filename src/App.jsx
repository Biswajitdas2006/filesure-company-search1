import { CompanyList } from './components/CompanyList';
import { DatasetOverview } from './components/DatasetOverview';
import { EmptyState } from './components/EmptyState';
import { ExportButton } from './components/ExportButton';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { NoResults } from './components/NoResults';
import { SearchBar } from './components/SearchBar';
import { SearchFilters } from './components/SearchFilters';
import { useCompanySearch } from './hooks/useCompanySearch';
import { ALL_FILTER_VALUE } from './utils/constants';

export function App() {
  const {
    allCompanies,
    datasetStats,
    stateOptions,
    statusOptions,
    query,
    setQuery,
    applySampleQuery,
    filters,
    filtersActive,
    setStateFilter,
    setStatusFilter,
    clearFilters,
    clearAll,
    browseAll,
    shouldShowResults,
    hasSearchQuery,
    isSearching,
    queryValidation,
    liveValidation,
    rawResultCount,
    results,
    paginatedResults,
    filteredCompanies,
    currentPage,
    totalPages,
    setCurrentPage,
  } = useCompanySearch();

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-slate-900">
      <Header
        totalCompanies={datasetStats.totalCompanies}
        onReset={clearAll}
      />

      <main className="flex-1">
        {/* Search Header Section */}
        <section
          aria-label="Company search"
          className="border-b border-sage-border bg-sage-band"
        >
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold tracking-wider text-sage-accent uppercase">
                Company Directory
              </p>
              <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                Search Indian Company Records
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-[#345041] sm:text-base">
                Quickly identify companies across {datasetStats.totalCompanies.toLocaleString('en-IN')} fictional records, distinguish similar names by CIN and status, and trace previous company names.
              </p>
            </div>

            <div className="mt-6 max-w-3xl">
              <SearchBar
                value={query}
                onChange={setQuery}
                onClear={() => setQuery('')}
                isSearching={isSearching}
                validation={liveValidation}
              />
            </div>
          </div>
        </section>

        {/* Main Directory Workspace */}
        <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          <DatasetOverview stats={datasetStats} />

          <SearchFilters
            filters={filters}
            stateOptions={stateOptions}
            statusOptions={statusOptions}
            filtersActive={filtersActive}
            onStateChange={setStateFilter}
            onStatusChange={setStatusFilter}
            onClearFilters={clearFilters}
            exportControls={
              <ExportButton
                allCompanies={allCompanies}
                filteredCompanies={filteredCompanies}
                showFilteredExport={shouldShowResults}
              />
            }
          />

          {!shouldShowResults ? (
            <EmptyState
              totalCompanies={datasetStats.totalCompanies}
              onSelectSample={applySampleQuery}
              onBrowseAll={browseAll}
            />
          ) : queryValidation.isInvalid || results.length === 0 ? (
            <NoResults
              query={queryValidation.trimmedQuery}
              isInvalidQuery={queryValidation.isInvalid}
              filtersActive={filtersActive}
              filters={filters}
              rawResultCount={rawResultCount}
              onClearFilters={clearFilters}
              onClearAll={clearAll}
            />
          ) : (
            <CompanyList
              items={paginatedResults}
              totalMatching={results.length}
              totalDataset={datasetStats.totalCompanies}
              query={queryValidation.effectiveQuery}
              hasSearchQuery={hasSearchQuery}
              filters={filters}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              onRemoveStateFilter={() => setStateFilter(ALL_FILTER_VALUE)}
              onRemoveStatusFilter={() => setStatusFilter(ALL_FILTER_VALUE)}
            />
          )}
        </div>
      </main>

      <Footer totalCompanies={datasetStats.totalCompanies} />
    </div>
  );
}

export default App;
