interface HeaderProps {
  totalCompanies: number;
  onReset: () => void;
}

export function Header({ totalCompanies, onReset }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-sage-border bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onReset}
          className="group flex items-center gap-3 rounded-lg text-left transition-opacity hover:opacity-90"
          aria-label="FileSure Company Search — return to initial view"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-900 shadow-xs">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <path
                d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"
                stroke="#95D5B2"
                strokeWidth="1.75"
                strokeLinejoin="round"
              />
              <path
                d="M14 3v5h5"
                stroke="#95D5B2"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9 14.5 11 16.5l4.5-4.5"
                stroke="#FFFFFF"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-lg font-bold tracking-tight text-navy-900">
              FileSure
            </span>
            <span className="text-xs font-medium text-slate-500">
              Company Search
            </span>
          </span>
        </button>

        <nav
          aria-label="Directory metadata"
          className="flex items-center gap-2 sm:gap-3"
        >
          <span className="hidden rounded-full border border-sage-border bg-sage-tint px-3 py-1 text-xs font-medium text-[#3b5749] sm:inline-flex">
            Demo Dataset · Fictional Records
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-border-strong bg-sage-pill px-3 py-1 text-xs font-semibold text-navy-900 tabular-nums">
            <span
              className="h-1.5 w-1.5 rounded-full bg-sage-accent"
              aria-hidden="true"
            />
            {totalCompanies.toLocaleString('en-IN')} Companies
          </span>
        </nav>
      </div>
    </header>
  );
}
