import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import Link from 'next/link';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Navbar } from '@/components/Navbar';
import { ContractForm } from '@/components/ContractForm';
import { UrgencyBadge } from '@/components/ui/Badge';
import { urgencyLevel, formatDate, formatCurrency, renewalLabel } from '@/lib/dates';
import { DeleteContractButton } from '@/components/DeleteContractButton';
import type { Metadata } from 'next';

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const contract = await prisma.contract.findUnique({
    where: { id: params.id },
    select: { vendorName: true },
  });
  return { title: contract?.vendorName ?? 'Contract' };
}

export default async function ContractDetailPage({ params }: Props) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect('/auth/signin');

  const contract = await prisma.contract.findUnique({ where: { id: params.id } });
  if (!contract || contract.userId !== session.user.id) notFound();

  const level = urgencyLevel(contract.renewalDate);
  const logs = await prisma.notificationLog.findMany({
    where: { contractId: params.id },
    orderBy: { sentAt: 'desc' },
    take: 10,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container-page py-8">
        <div className="mx-auto max-w-2xl">
          {/* Breadcrumb */}
          <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500">
            <Link href="/dashboard" className="hover:text-gray-700">Dashboard</Link>
            <span>/</span>
            <span className="text-gray-900">{contract.vendorName}</span>
          </nav>

          {/* Summary card */}
          <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold text-gray-900">{contract.vendorName}</h1>
                  <UrgencyBadge level={level} />
                </div>
                {contract.description && (
                  <p className="mt-1 text-sm text-gray-500">{contract.description}</p>
                )}
              </div>
              {contract.contractValue != null && (
                <p className="text-xl font-bold text-gray-900">
                  {formatCurrency(contract.contractValue)}
                  <span className="ml-1 text-sm font-normal text-gray-400">/yr</span>
                </p>
              )}
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Stat label="Renewal date" value={formatDate(contract.renewalDate)} />
              <Stat label="Time remaining" value={renewalLabel(contract.renewalDate)} />
              <Stat label="Notice period" value={`${contract.noticePeriodDays} days`} />
              <Stat label="Status" value={contract.status} />
            </dl>

            {contract.notes && (
              <div className="mt-4 rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
                <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">Notes</p>
                <p className="whitespace-pre-line">{contract.notes}</p>
              </div>
            )}
          </div>

          {/* Edit form */}
          <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <h2 className="mb-6 text-base font-semibold text-gray-900">Edit contract</h2>
            <ContractForm defaultValues={contract} contractId={contract.id} />
          </div>

          {/* Notification log */}
          {logs.length > 0 && (
            <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h2 className="mb-4 text-base font-semibold text-gray-900">Notification history</h2>
              <div className="space-y-2">
                {logs.map((log) => (
                  <div key={log.id} className="flex items-center gap-3 text-sm text-gray-600">
                    <span className={log.success ? 'text-success-600' : 'text-danger-600'}>
                      {log.success ? '✓' : '✗'}
                    </span>
                    <span>{log.channel}</span>
                    <span className="text-gray-400">·</span>
                    <span>{log.daysBeforeRenewal} days before renewal</span>
                    <span className="ml-auto text-gray-400 text-xs">
                      {log.sentAt.toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Danger zone */}
          <div className="rounded-2xl border border-danger-200 bg-danger-50 p-6">
            <h2 className="mb-2 text-base font-semibold text-danger-800">Danger zone</h2>
            <p className="mb-4 text-sm text-danger-700">
              Deleting this contract is permanent and will remove all notification history.
            </p>
            <DeleteContractButton contractId={contract.id} vendorName={contract.vendorName} />
          </div>
        </div>
      </main>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-gray-900">{value}</dd>
    </div>
  );
}
