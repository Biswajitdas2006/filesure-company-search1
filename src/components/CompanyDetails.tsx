import type { Company } from '../types/company';
import {
  decodeCinMetadata,
  formatDate,
  formatInrExact,
} from '../utils/formatters';

interface CompanyDetailsProps {
  id: string;
  company: Company;
}

export function CompanyDetails({ id, company }: CompanyDetailsProps) {
  const cinMeta = decodeCinMetadata(company.cin);

  return (
    <div
      id={id}
      className="border-t border-sage-border/70 bg-sage-tint/80 px-4 py-4 sm:px-5"
    >
      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <h4 className="mb-2.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Dataset Record Fields
          </h4>
          <dl className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs text-slate-500">CIN (company_number)</dt>
              <dd className="mt-0.5 break-all font-mono text-xs font-medium text-slate-900">
                {company.cin}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Status</dt>
              <dd className="mt-0.5 font-medium text-slate-900">
                {company.status}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">Current Legal Name</dt>
              <dd className="mt-0.5 break-words font-medium text-slate-900">
                {company.name}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">
                Previous Name (old_name)
              </dt>
              <dd className="mt-0.5 break-words text-slate-800">
                {company.previousNames.length > 0
                  ? company.previousNames.join(', ')
                  : 'None recorded in dataset'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Registered State</dt>
              <dd className="mt-0.5 text-slate-900">{company.state}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Incorporation Date</dt>
              <dd className="mt-0.5 tabular-nums text-slate-900">
                {formatDate(company.incorporated)}{' '}
                <span className="text-xs text-slate-500">
                  ({company.incorporated})
                </span>
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs text-slate-500">
                Paid-Up Capital (INR)
              </dt>
              <dd className="mt-0.5 font-medium tabular-nums text-slate-900">
                {formatInrExact(company.paidUpCapitalInr)}
              </dd>
            </div>
          </dl>
        </div>

        {cinMeta && (
          <div className="border-t border-slate-200/80 pt-4 md:border-t-0 md:border-l md:pt-0 md:pl-5">
            <h4 className="mb-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Structure Decoded From CIN
            </h4>
            <p className="mb-2.5 text-xs text-slate-400">
              Parsed deterministically from the 21-character company number.
            </p>
            <dl className="grid grid-cols-2 gap-2.5 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Listing Status</dt>
                <dd className="mt-0.5 font-medium text-slate-800">
                  {cinMeta.listingLabel}{' '}
                  <span className="font-mono text-xs text-slate-500">
                    ({cinMeta.listingCode})
                  </span>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">State Code</dt>
                <dd className="mt-0.5 font-mono text-xs font-medium text-slate-800">
                  {cinMeta.stateCode}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-slate-500">Entity Class</dt>
                <dd className="mt-0.5 font-medium text-slate-800">
                  {cinMeta.companyClassLabel}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">NIC Segment</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-800">
                  {cinMeta.industryCode}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Seq. Reg. No.</dt>
                <dd className="mt-0.5 font-mono text-xs text-slate-800">
                  {cinMeta.registrationNumber}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
