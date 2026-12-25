interface FooterProps {
  totalCompanies: number;
}

export function Footer({ totalCompanies }: FooterProps) {
  return (
    <footer className="mt-auto border-t border-sage-border bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-semibold text-navy-900">FileSure</span>
          <span aria-hidden="true">·</span>
          <span>Company Search Platform</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{totalCompanies} local records</span>
        </div>
        <p className="max-w-xl sm:text-right">
          Self-contained demonstration using a supplied fictional Indian company dataset. Records are not official MCA or government filings.
        </p>
      </div>
    </footer>
  );
}
