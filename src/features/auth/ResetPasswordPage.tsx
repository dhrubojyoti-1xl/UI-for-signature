import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Check, ShieldCheck } from 'lucide-react';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setIsLoading(true);
    setError('');
    try {
      const { default: api } = await import('@/lib/api');
      await api.post('/auth/reset-password', { token, password });
      setIsSuccess(true);
    } catch (err: unknown) {
      const { normalizeError } = await import('@/lib/api');
      setError(normalizeError(err).message);
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--color-success-50)]">
          <ShieldCheck className="h-7 w-7 text-[var(--color-success-600)]" />
        </div>
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Password reset</h2>
        <p className="mt-3 text-[var(--text-tertiary)]">
          Your password has been successfully reset. You can now sign in with your new password.
        </p>
        <Link
          to="/login"
          className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-brand-600)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--color-brand-700)]"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="text-center">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Invalid link</h2>
        <p className="mt-3 text-[var(--text-tertiary)]">
          This password reset link is invalid or has expired. Please request a new one.
        </p>
        <Link
          to="/forgot-password"
          className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-brand-600)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--color-brand-700)]"
        >
          Request new link
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-[var(--text-primary)]">Set new password</h2>
        <p className="mt-2 text-[var(--text-tertiary)]">
          Choose a strong password for your account.
        </p>
      </div>

      {error && (
        <div className="mb-5 rounded-xl border border-[var(--color-danger-500)]/20 bg-[var(--color-danger-50)] p-4">
          <p className="text-sm text-[var(--color-danger-700)]">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="newPassword" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
            New password
          </label>
          <div className="relative">
            <input
              id="newPassword"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              autoComplete="new-password"
              className="w-full rounded-xl border border-[var(--border-primary)] bg-[var(--surface-primary)] px-4 py-3 pr-11 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-xs transition-all focus:border-[var(--border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-500)]/20"
              placeholder="Enter new password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-[var(--text-primary)]">
            Confirm password
          </label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            autoComplete="new-password"
            className="w-full rounded-xl border border-[var(--border-primary)] bg-[var(--surface-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-xs transition-all focus:border-[var(--border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-500)]/20"
            placeholder="Confirm new password"
          />
          {confirmPassword && password !== confirmPassword && (
            <p className="mt-1.5 text-xs text-[var(--color-danger-600)]">Passwords do not match</p>
          )}
          {confirmPassword && password === confirmPassword && (
            <div className="mt-1.5 flex items-center gap-1.5">
              <Check className="h-3.5 w-3.5 text-[var(--color-success-600)]" />
              <span className="text-xs text-[var(--color-success-600)]">Passwords match</span>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading || password !== confirmPassword}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--color-brand-600)] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[var(--color-brand-700)] disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            'Reset password'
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
