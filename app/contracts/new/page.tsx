import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import Link from 'next/link';
import { authOptions } from '@/lib/auth';
import { Navbar } from '@/components/Navbar';
import { ContractForm } from '@/components/ContractForm';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Add contract' };

export default async function NewContractPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect('/auth/signin');

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container-page py-8">
        <div className="mx-auto max-w-2xl">
          {/* Breadcrumb */}
          <nav className="mb-6 flex items-center gap-2 text-sm text-gray-500">
            <Link href="/dashboard" className="hover:text-gray-700">Dashboard</Link>
            <span>/</span>
            <span className="text-gray-900">Add contract</span>
          </nav>

          <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <h1 className="mb-6 text-xl font-bold text-gray-900">Add a contract</h1>
            <ContractForm />
          </div>
        </div>
      </main>
    </div>
  );
}
