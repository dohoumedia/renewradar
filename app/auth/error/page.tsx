import Link from 'next/link';

export default function AuthErrorPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <h1 className="mb-2 text-xl font-semibold text-gray-900">Sign-in failed</h1>
        <p className="mb-6 text-sm text-gray-500">
          Something went wrong. Your link may have expired — they&apos;re valid for 24 hours.
        </p>
        <Link
          href="/auth/signin"
          className="inline-flex w-full items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
        >
          Try again
        </Link>
      </div>
    </div>
  );
}
