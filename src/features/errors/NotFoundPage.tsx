import { Link } from 'react-router-dom';
import { Home, ArrowLeft, Compass, LifeBuoy } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)] px-4 py-16">
      <div className="w-full max-w-md text-center">
        <div className="relative mx-auto mb-8 flex h-40 w-40 items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-[var(--color-brand-50)] dark:bg-[var(--color-brand-950)]" />
          <div className="absolute inset-3 rounded-full border-2 border-dashed border-[var(--color-brand-200)] dark:border-[var(--color-brand-800)]" />
          <Compass className="relative h-14 w-14 text-[var(--color-brand-500)]" strokeWidth={1.5} />
          <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-[var(--border-primary)] bg-[var(--surface-primary)] px-3 py-1 text-xs font-semibold tracking-wide text-[var(--text-tertiary)] shadow-sm">
            404
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          We couldn't find that page.
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-tertiary)]">
          The page you're looking for doesn't exist, may have been moved, or you might not have
          permission to view it. Check the URL, or head back to somewhere familiar.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/app"
            className="inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-brand-600)] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[var(--color-brand-700)]"
          >
            <Home className="h-4 w-4" />
            Go to Dashboard
          </Link>
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] px-5 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
        </div>

        <Link
          to="/app/support"
          className="mt-8 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-link)] hover:underline"
        >
          <LifeBuoy className="h-4 w-4" />
          Contact support
        </Link>
      </div>
    </div>
  );
}
