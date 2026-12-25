import { Building2, CheckCircle2, History, MapPin } from 'lucide-react';
import type { DatasetStats } from '../types/company';

interface DatasetOverviewProps {
  stats: DatasetStats;
}

export function DatasetOverview({ stats }: DatasetOverviewProps) {
  const items = [
    {
      label: 'Total Companies',
      value: stats.totalCompanies.toLocaleString('en-IN'),
      detail: `${stats.distinctNameCount.toLocaleString('en-IN')} distinct names`,
      icon: Building2,
      tone: 'text-navy-900',
    },
    {
      label: 'Active Status',
      value: stats.activeCompanies.toLocaleString('en-IN'),
      detail: `${Math.round((stats.activeCompanies / Math.max(1, stats.totalCompanies)) * 100)}% of directory`,
      icon: CheckCircle2,
      tone: 'text-emerald-700',
    },
    {
      label: 'With Previous Name',
      value: stats.companiesWithPreviousName.toLocaleString('en-IN'),
      detail: 'Searchable history',
      icon: History,
      tone: 'text-sage-accent',
    },
    {
      label: 'Registered States',
      value: stats.stateCount.toLocaleString('en-IN'),
      detail: `${stats.earliestIncorporationYear}–${stats.latestIncorporationYear}`,
      icon: MapPin,
      tone: 'text-slate-700',
    },
  ];

  return (
    <section aria-label="Directory overview" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="flex items-start gap-3 rounded-xl border border-sage-border bg-white px-4 py-3.5 shadow-xs"
          >
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sage-tint text-sage-accent ring-1 ring-sage-border/70">
              <Icon className="h-4.5 w-4.5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">{item.label}</p>
              <p className={`mt-0.5 text-xl font-bold tracking-tight tabular-nums ${item.tone}`}>
                {item.value}
              </p>
              <p className="truncate text-xs text-slate-400">{item.detail}</p>
            </div>
          </div>
        );
      })}
    </section>
  );
}
