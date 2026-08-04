import { Outlet, Navigate } from 'react-router-dom';
import { useAppSelector } from '@/store';
import { Mail, Shield } from 'lucide-react';

export default function AuthLayout() {
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--bg-primary)]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border-primary)] border-t-[var(--color-brand-600)]" />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  return (
    <div className="flex min-h-screen bg-[var(--bg-secondary)]">
      <div className="hidden lg:flex lg:w-1/2 xl:w-[55%] relative overflow-hidden bg-gradient-to-br from-[var(--color-brand-900)] via-[var(--color-brand-800)] to-[var(--color-brand-950)]">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 h-64 w-64 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute bottom-32 right-20 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/3 h-48 w-48 rounded-full bg-white/15 blur-2xl" />
        </div>

        <div className="relative flex flex-col justify-between p-12 xl:p-16 text-white z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15 backdrop-blur-sm">
              <Mail className="h-5 w-5" />
            </div>
            <span className="text-xl font-semibold tracking-tight">SignaturePro</span>
          </div>

          <div className="max-w-lg space-y-8">
            <h1 className="text-4xl xl:text-5xl font-bold leading-tight tracking-tight">
              Professional email signatures, managed at scale
            </h1>
            <p className="text-lg text-white/70 leading-relaxed">
              Create stunning, brand-consistent email signatures for your entire organisation.
              Deploy to Gmail in minutes with centralised control and real-time analytics.
            </p>

            <div className="space-y-4 pt-4">
              {[
                'Drag-and-drop signature builder',
                'Centralised brand management',
                'One-click Gmail deployment',
                'Real-time adoption analytics',
              ].map((feature) => (
                <div key={feature} className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-white/20">
                    <Shield className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-white/80">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-sm text-white/40">
            Trusted by 2,000+ organisations worldwide
          </p>
        </div>
      </div>

      <div className="flex w-full lg:w-1/2 xl:w-[45%] items-center justify-center p-6 sm:p-8 lg:p-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-brand-600)]">
              <Mail className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-semibold text-[var(--text-primary)]">SignaturePro</span>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
