import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'RenewRadar — Never miss a contract renewal',
  description:
    'Track vendor contracts and software subscriptions. Get email and Slack reminders before auto-renewals sneak up on you. One avoided renewal pays for a whole year.',
};

const BENEFITS = [
  {
    icon: '📅',
    title: 'Know before it auto-renews',
    body: 'Get reminders at 90, 60, 30, and 7 days before every renewal — plenty of time to cancel or renegotiate.',
  },
  {
    icon: '💸',
    title: 'Protect your budget',
    body: 'See the total annual value of every tracked contract at a glance. One avoided $2,400 renewal pays for the tool for years.',
  },
  {
    icon: '🔔',
    title: 'Email & Slack alerts',
    body: 'Reminders land wherever your team already works — inbox or Slack channel, no new tools to learn.',
  },
  {
    icon: '⚡',
    title: 'Set up in 2 minutes',
    body: 'No complex integrations. Just add your contracts, set your reminder windows, and relax.',
  },
  {
    icon: '🔒',
    title: 'Private by default',
    body: 'Your contract data stays yours. We store only what we need to send you reminders — nothing more.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <header className="border-b border-gray-100">
        <div className="container-page flex h-16 items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-brand-600 text-lg">
            <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
            RenewRadar
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/signin" className="text-sm font-medium text-gray-600 hover:text-gray-900">
              Sign in
            </Link>
            <Link
              href="/auth/signin"
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
            >
              Get started free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="container-page py-20 text-center">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 inline-block rounded-full bg-warning-100 px-4 py-1 text-sm font-medium text-warning-700">
            Stop losing money to surprise auto-renewals
          </p>
          <h1 className="mb-6 text-5xl font-bold leading-tight tracking-tight text-gray-900 sm:text-6xl">
            Never miss a contract <span className="text-brand-600">renewal</span> again
          </h1>
          <p className="mb-10 text-xl leading-relaxed text-gray-500">
            RenewRadar tracks your vendor contracts and software subscriptions. Get email and Slack
            reminders before anything auto-renews — with enough time to actually do something about it.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href="/auth/signin"
              className="rounded-xl bg-brand-600 px-8 py-3.5 text-base font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              Start tracking for free →
            </Link>
            <p className="text-sm text-gray-400">No credit card required</p>
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section className="border-y border-gray-100 bg-gray-50 py-10">
        <div className="container-page text-center">
          <p className="text-sm font-medium text-gray-500">
            Built for operations managers, office managers, and business owners who are tired of
            surprise invoices
          </p>
        </div>
      </section>

      {/* Benefits */}
      <section className="container-page py-20">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-12 text-center text-3xl font-bold text-gray-900">
            Everything you need, nothing you don't
          </h2>
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {BENEFITS.map(({ icon, title, body }) => (
              <div key={title} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-3 text-3xl">{icon}</div>
                <h3 className="mb-2 font-semibold text-gray-900">{title}</h3>
                <p className="text-sm leading-relaxed text-gray-500">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-20">
        <div className="container-page">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="mb-12 text-3xl font-bold text-gray-900">How it works</h2>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              {[
                { step: '1', title: 'Add your contracts', body: 'Enter vendor name, renewal date, and notice period.' },
                { step: '2', title: 'Set your reminders', body: 'Choose when you want to be alerted: 90, 30, 7 days — your call.' },
                { step: '3', title: 'Relax', body: 'We send you alerts by email or Slack. You decide what to do.' },
              ].map(({ step, title, body }) => (
                <div key={step} className="flex flex-col items-center text-center">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-xl font-bold text-white">
                    {step}
                  </div>
                  <h3 className="mb-2 font-semibold text-gray-900">{title}</h3>
                  <p className="text-sm text-gray-500">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-20 text-center">
        <div className="mx-auto max-w-2xl rounded-3xl bg-brand-600 px-8 py-16">
          <h2 className="mb-4 text-3xl font-bold text-white">
            Start tracking in 2 minutes
          </h2>
          <p className="mb-8 text-brand-100">
            One avoided auto-renewal pays for the tool. No credit card required.
          </p>
          <Link
            href="/auth/signin"
            className="inline-flex rounded-xl bg-white px-8 py-3.5 text-base font-semibold text-brand-700 shadow hover:bg-brand-50"
          >
            Get started free →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="container-page flex flex-col items-center justify-between gap-4 text-sm text-gray-400 sm:flex-row">
          <p>© {new Date().getFullYear()} RenewRadar. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="/privacy" className="hover:text-gray-600">Privacy</Link>
            <Link href="/terms" className="hover:text-gray-600">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
