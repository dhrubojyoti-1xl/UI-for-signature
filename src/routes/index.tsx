import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import AuthLayout from '@/layouts/AuthLayout';
import AppLayout from '@/layouts/AppLayout';

const PageLoader = () => (
  <div className="flex h-full min-h-[400px] items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border-primary)] border-t-[var(--color-brand-600)]" />
  </div>
);

function lazyLoad(factory: () => Promise<{ default: React.ComponentType }>) {
  const Component = lazy(factory);
  return (
    <Suspense fallback={<PageLoader />}>
      <Component />
    </Suspense>
  );
}

const LoginPage = () => lazyLoad(() => import('@/features/auth/LoginPage'));
const RegisterPage = () => lazyLoad(() => import('@/features/auth/RegisterPage'));
const ForgotPasswordPage = () => lazyLoad(() => import('@/features/auth/ForgotPasswordPage'));
const ResetPasswordPage = () => lazyLoad(() => import('@/features/auth/ResetPasswordPage'));

const DashboardPage = () => lazyLoad(() => import('@/features/dashboard/DashboardPage'));
const SignaturesPage = () => lazyLoad(() => import('@/features/signatures/SignaturesPage'));
const SignatureBuilderPage = () => lazyLoad(() => import('@/features/signatures/SignatureBuilderPage'));
const TemplatesPage = () => lazyLoad(() => import('@/features/templates/TemplatesPage'));
const TemplateDetailPage = () => lazyLoad(() => import('@/features/templates/TemplateDetailPage'));
const UsersPage = () => lazyLoad(() => import('@/features/users/UsersPage'));
const UserDetailPage = () => lazyLoad(() => import('@/features/users/UserDetailPage'));
const CompanyPage = () => lazyLoad(() => import('@/features/companies/CompanyPage'));
const SchedulesPage = () => lazyLoad(() => import('@/features/schedules/SchedulesPage'));
const AssetsPage = () => lazyLoad(() => import('@/features/assets/AssetsPage'));
const AnalyticsPage = () => lazyLoad(() => import('@/features/analytics/AnalyticsPage'));
const BillingPage = () => lazyLoad(() => import('@/features/billing/BillingPage'));
const NotificationsPage = () => lazyLoad(() => import('@/features/notifications/NotificationsPage'));
const SupportPage = () => lazyLoad(() => import('@/features/support/SupportPage'));
const AdminPage = () => lazyLoad(() => import('@/features/administration/AdminPage'));
const NotFoundPage = () => lazyLoad(() => import('@/features/errors/NotFoundPage'));
const SettingsPage = () => lazyLoad(() => import('@/features/dashboard/SettingsPage'));

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/login" replace />,
  },
  {
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'forgot-password', element: <ForgotPasswordPage /> },
      { path: 'reset-password', element: <ResetPasswordPage /> },
    ],
  },
  {
    path: '/app',
    element: <AppLayout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'signatures', element: <SignaturesPage /> },
      { path: 'signatures/new', element: <SignatureBuilderPage /> },
      { path: 'signatures/:id', element: <SignatureBuilderPage /> },
      { path: 'templates', element: <TemplatesPage /> },
      { path: 'templates/:id', element: <TemplateDetailPage /> },
      { path: 'users', element: <UsersPage /> },
      { path: 'users/:id', element: <UserDetailPage /> },
      { path: 'company', element: <CompanyPage /> },
      { path: 'schedules', element: <SchedulesPage /> },
      { path: 'assets', element: <AssetsPage /> },
      { path: 'analytics', element: <AnalyticsPage /> },
      { path: 'billing', element: <BillingPage /> },
      { path: 'notifications', element: <NotificationsPage /> },
      { path: 'support', element: <SupportPage /> },
      { path: 'admin/*', element: <AdminPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
