import Link from 'next/link';
import type { Contract } from '@prisma/client';
import { urgencyLevel, renewalLabel, formatDate, formatCurrency } from '@/lib/dates';
import { UrgencyBadge, Badge } from '@/components/ui/Badge';

const statusVariant: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'neutral'> = {
  ACTIVE: 'default',
  CANCELLED: 'neutral',
  RENEWED: 'success',
  EXPIRED: 'danger',
};

export function ContractCard({ contract }: { contract: Contract }) {
  const level = urgencyLevel(contract.renewalDate);
  const label = renewalLabel(contract.renewalDate);

  return (
    <Link
      href={`/contracts/${contract.id}`}
      className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold text-gray-900">
              {contract.vendorName}
            </h3>
            <UrgencyBadge level={level} />
            {contract.status !== 'ACTIVE' && (
              <Badge variant={statusVariant[contract.status]}>
                {contract.status.charAt(0) + contract.status.slice(1).toLowerCase()}
              </Badge>
            )}
          </div>

          {contract.description && (
            <p className="mt-1 line-clamp-1 text-sm text-gray-500">{contract.description}</p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
            <span>
              Renews <strong className="text-gray-700">{formatDate(contract.renewalDate)}</strong>
            </span>
            <span className={level === 'critical' ? 'font-medium text-danger-600' : ''}>
              {label}
            </span>
            {contract.noticePeriodDays > 0 && (
              <span>{contract.noticePeriodDays}d notice required</span>
            )}
          </div>
        </div>

        <div className="shrink-0 text-right">
          {contract.contractValue != null && (
            <p className="text-base font-semibold text-gray-900">
              {formatCurrency(contract.contractValue)}
              <span className="ml-1 text-xs font-normal text-gray-400">/yr</span>
            </p>
          )}
          <svg
            className="ml-auto mt-2 h-4 w-4 text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </Link>
  );
}
