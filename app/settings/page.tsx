import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Navbar } from '@/components/Navbar';
import { SettingsForm } from '@/components/SettingsForm';
import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Settings' };

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) redirect('/auth/signin');

  const prefs = await prisma.notificationPreference.findUnique({
    where: { userId: session.user.id },
  });

  const defaultPrefs = {
    emailEnabled: prefs?.emailEnabled ?? true,
    slackWebhook: prefs?.slackWebhook ?? '',
    reminderDays: (prefs?.reminderDays as number[]) ?? [90, 60, 30, 7],
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="container-page py-8">
        <div className="mx-auto max-w-2xl">
          <h1 className="mb-2 text-2xl font-bold text-gray-900">Settings</h1>
          <p className="mb-8 text-sm text-gray-500">
            Configure how and when RenewRadar notifies you.
          </p>

          <div className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
            <h2 className="mb-6 text-base font-semibold text-gray-900">
              Notification preferences
            </h2>
            <SettingsForm defaultValues={defaultPrefs} userEmail={session.user.email ?? ''} />
          </div>

          {/* Account info */}
          <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-base font-semibold text-gray-900">Account</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center gap-2">
                <dt className="w-24 text-gray-500">Email</dt>
                <dd className="font-medium text-gray-900">{session.user.email}</dd>
              </div>
              <div className="flex items-center gap-2">
                <dt className="w-24 text-gray-500">Name</dt>
                <dd className="font-medium text-gray-900">{session.user.name ?? '—'}</dd>
              </div>
            </dl>
          </div>
        </div>
      </main>
    </div>
  );
}
