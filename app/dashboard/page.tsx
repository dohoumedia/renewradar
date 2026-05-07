import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import Link from 'next/link';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Navbar } from '@/components/Navbar';
import { ContractCard } from '@/components/ContractCard';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect('/auth/signin');

  const contracts = await prisma.contract.findMany({
    where: { userId: session.user.id, status: 'ACTIVE' },
    orderBy: { renewalDate: 'asc' },
  });

  const allContracts = await prisma.contract.findMany({
    where: { userId: session.user.id },
    orderBy: { renewalDate: 'asc' },
  });

  // Stats
  const activeCount = contracts.length;
  const criticalCount = contracts.filter((c) => {
    const days = Math.round(
      (c.renewalDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    );
    return days >= 0 && days <= 7;
  }).length;
  const totalValue = contracts.reduce((sum, c) => sum + (c.contractValue ?? 0), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <main className="container-page py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">
              Track your contracts and vendor renewals
            </p>
          </div>
          <Link
            href="/contracts/new"
            className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            Add contract
          </Link>
        </div>

        {/* Stats row */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="Active contracts" value={activeCount} />
          <StatCard
            label="Renewing within 7 days"
            value={criticalCount}
            urgent={criticalCount > 0}
          />
          <StatCard
            label="Total annual value tracked"
            value={totalValue > 0 ? `$${totalValue.toLocaleString()}` : '—'}
          />
        </div>

        {/* Contract list */}
        {allContracts.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="space-y-3">
            <h2 className="text-sm font-medium text-gray-500">
              All contracts ({allContracts.length})
            </h2>
            {allContracts.map((contract) => (
              <ContractCard key={contract.id} contract={contract} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function StatCard({
  label,
  value,
  urgent,
}: {
  label: string;
  value: string | number;
  urgent?: boolean;
}) {
  return (
    <div
      className={`rounded-xl border bg-white p-5 shadow-sm ${
        urgent ? 'border-danger-200 bg-danger-50' : 'border-gray-200'
      }`}
    >
      <p className="text-sm text-gray-500">{label}</p>
      <p
        className={`mt-1 text-3xl font-bold ${
          urgent ? 'text-danger-600' : 'text-gray-900'
        }`}
      >
        {value}
      </p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-white py-16 text-center">
      <svg
        className="mb-4 h-12 w-12 text-gray-300"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
        />
      </svg>
      <h3 className="mb-1 text-base font-medium text-gray-900">No contracts yet</h3>
      <p className="mb-6 text-sm text-gray-500">
        Add your first contract to start tracking renewals.
      </p>
      <Link
        href="/contracts/new"
        className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
      >
        Add your first contract
      </Link>
    </div>
  );
}
