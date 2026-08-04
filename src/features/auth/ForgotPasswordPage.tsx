import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Mail } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const { default: api } = await import('@/lib/api');
      await api.post('/auth/forgot-password', { email });
      setIsSubmitted(true);
    } catch {
      setIsSubmitted(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-success-50)]">
          <Mail className="h-7 w-7 text-[var(--color-success-600)]" />
        </div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Check your email</h2>
        <p className="mt-3 text-[var(--text-tertiary)] leading-relaxed">
          If an account exists for <strong className="text-[var(--text-primary)]">{email}</strong>, we've sent
          password reset instructions.
        </p>
        <Link
          to="/login"
          className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[var(--text-link)] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Reset your password</h2>
        <p className="mt-2 text-[var(--text-tertiary)]">
          Enter the email address associated with your account and we'll send you a reset link.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="resetEmail" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
            Email address
          </label>
          <input
            id="resetEmail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
            autoComplete="email"
            className="w-full rounded-xl border border-[var(--border-primary)] bg-[var(--surface-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-xs transition-all focus:border-[var(--border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-500)]/20"
            placeholder="you@company.com"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-brand-600)] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[var(--color-brand-700)] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            'Send reset link'
          )}
        </button>
      </form>

      <p className="mt-8 text-center">
        <Link to="/login" className="inline-flex items-center gap-2 text-sm font-medium text-[var(--text-link)] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
