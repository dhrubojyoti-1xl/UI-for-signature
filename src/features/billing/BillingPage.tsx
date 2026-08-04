import { useEffect, useState } from 'react';
import {
  CreditCard,
  Check,
  Download,
  Sparkles,
  Users,
  PenTool,
  LayoutTemplate,
  HardDrive,
  Calendar,
  Tag,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/Dialog';
import type { Invoice, Plan, Subscription } from '@/types';
import { cn, formatDate } from '@/lib/utils';

const MOCK_PLAN: Plan = {
  _id: 'plan_growth',
  name: 'Growth',
  slug: 'growth',
  description: 'For growing teams that need automated signature deployment.',
  price: 4900,
  currency: 'USD',
  interval: 'monthly',
  features: [
    { key: 'users', label: 'Up to 150 users', included: true },
    { key: 'templates', label: 'Unlimited templates', included: true },
    { key: 'schedules', label: 'Automated schedules', included: true },
    { key: 'sso', label: 'Single sign-on', included: false },
  ],
  limits: { maxUsers: 150, maxSignatures: 150, maxTemplates: 50, maxAssetStorage: 5120, maxSchedules: 10 },
  isActive: true,
  isFeatured: true,
  sortOrder: 2,
  createdAt: '2025-01-01T09:00:00Z',
};

const MOCK_SUBSCRIPTION: Subscription = {
  _id: 'sub_1',
  companyId: 'c1',
  planId: 'plan_growth',
  status: 'active',
  currentPeriodStart: '2026-07-20T00:00:00Z',
  currentPeriodEnd: '2026-08-20T00:00:00Z',
  cancelAtPeriodEnd: false,
  paymentMethod: 'Visa •••• 4242',
};

const MOCK_PLANS: Plan[] = [
  {
    _id: 'plan_starter',
    name: 'Starter',
    slug: 'starter',
    description: 'For small teams getting started.',
    price: 1900,
    currency: 'USD',
    interval: 'monthly',
    features: [
      { key: 'users', label: 'Up to 25 users', included: true },
      { key: 'templates', label: '10 templates', included: true },
      { key: 'schedules', label: 'Automated schedules', included: false },
      { key: 'sso', label: 'Single sign-on', included: false },
    ],
    limits: { maxUsers: 25, maxSignatures: 25, maxTemplates: 10, maxAssetStorage: 1024, maxSchedules: 0 },
    isActive: true,
    isFeatured: false,
    sortOrder: 1,
    createdAt: '2025-01-01T09:00:00Z',
  },
  MOCK_PLAN,
  {
    _id: 'plan_scale',
    name: 'Scale',
    slug: 'scale',
    description: 'For larger organisations with advanced needs.',
    price: 12900,
    currency: 'USD',
    interval: 'monthly',
    features: [
      { key: 'users', label: 'Unlimited users', included: true },
      { key: 'templates', label: 'Unlimited templates', included: true },
      { key: 'schedules', label: 'Automated schedules', included: true },
      { key: 'sso', label: 'Single sign-on', included: true },
    ],
    limits: { maxUsers: 999999, maxSignatures: 999999, maxTemplates: 999, maxAssetStorage: 51200, maxSchedules: 999 },
    isActive: true,
    isFeatured: false,
    sortOrder: 3,
    createdAt: '2025-01-01T09:00:00Z',
  },
];

const MOCK_INVOICES: Invoice[] = [
  { _id: 'inv_1', companyId: 'c1', amount: 4900, currency: 'USD', status: 'paid', paidAt: '2026-07-20T09:00:00Z', createdAt: '2026-07-20T09:00:00Z' },
  { _id: 'inv_2', companyId: 'c1', amount: 4900, currency: 'USD', status: 'paid', paidAt: '2026-06-20T09:00:00Z', createdAt: '2026-06-20T09:00:00Z' },
  { _id: 'inv_3', companyId: 'c1', amount: 4900, currency: 'USD', status: 'paid', paidAt: '2026-05-20T09:00:00Z', createdAt: '2026-05-20T09:00:00Z' },
  { _id: 'inv_4', companyId: 'c1', amount: 4900, currency: 'USD', status: 'failed', createdAt: '2026-04-20T09:00:00Z' },
];

function formatCurrencyValue(cents: number, currency: string) {
  const symbol = currency === 'USD' ? '$' : currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : `${currency} `;
  return `${symbol}${(cents / 100).toLocaleString('en-GB', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
}

function invoiceStatusVariant(status: Invoice['status']) {
  switch (status) {
    case 'paid':
      return 'success' as const;
    case 'pending':
      return 'warning' as const;
    case 'failed':
      return 'danger' as const;
    default:
      return 'default' as const;
  }
}

function UsageMeter({
  icon: Icon,
  label,
  used,
  limit,
}: {
  icon: React.ElementType;
  label: string;
  used: number;
  limit: number;
}) {
  const unlimited = limit >= 99999;
  const pct = unlimited ? 12 : Math.min(100, Math.round((used / limit) * 100));
  const nearLimit = !unlimited && pct >= 85;
  return (
    <div>
      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
          <Icon className="h-4 w-4 text-[var(--text-tertiary)]" /> {label}
        </span>
        <span className="text-[var(--text-tertiary)]">
          {used.toLocaleString('en-GB')} / {unlimited ? 'Unlimited' : limit.toLocaleString('en-GB')}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-tertiary)]">
        <div
          className={cn('h-full rounded-full transition-all', nearLimit ? 'bg-[var(--color-warning-500)]' : 'bg-[var(--color-brand-600)]')}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default function BillingPage() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [upgradeTarget, setUpgradeTarget] = useState<Plan | null>(null);
  const [couponCode, setCouponCode] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { getCurrentPlan, getPlans, getInvoices } = await import('@/services/billing.service');
        const [current, allPlans, invoiceRes] = await Promise.all([
          getCurrentPlan(),
          getPlans(),
          getInvoices({ limit: 20 }),
        ]);
        if (active) {
          setPlan(current.plan);
          setSubscription(current.subscription);
          setPlans(allPlans);
          setInvoices(invoiceRes.data);
        }
      } catch {
        if (active) {
          setPlan(MOCK_PLAN);
          setSubscription(MOCK_SUBSCRIPTION);
          setPlans(MOCK_PLANS);
          setInvoices(MOCK_INVOICES);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const usedUsers = 128;
  const usedTemplates = 9;
  const usedStorage = 1840;
  const usedSchedules = 4;

  const handleUpgrade = async () => {
    if (!upgradeTarget) return;
    try {
      const { subscribe } = await import('@/services/billing.service');
      await subscribe(upgradeTarget._id, { paymentMethod: 'card', couponCode: couponCode || undefined });
    } catch {
      // demo mode — no backend available
    } finally {
      setPlan(upgradeTarget);
      setUpgradeTarget(null);
      setCouponCode('');
    }
  };

  if (isLoading || !plan) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-9 w-64 animate-pulse rounded bg-[var(--bg-tertiary)]" />
        <div className="h-52 animate-pulse rounded-2xl bg-[var(--bg-tertiary)]" />
        <div className="h-72 animate-pulse rounded-2xl bg-[var(--bg-tertiary)]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Billing &amp; subscription
        </h1>
        <p className="mt-1.5 text-sm text-[var(--text-tertiary)]">
          Manage your plan, monitor usage, and review invoice history.
        </p>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Badge variant="brand" size="md">
                Current plan
              </Badge>
              {subscription?.cancelAtPeriodEnd && (
                <Badge variant="warning" size="md">
                  Cancels {subscription ? formatDate(subscription.currentPeriodEnd) : ''}
                </Badge>
              )}
            </div>
            <h2 className="mt-2 text-2xl font-bold text-[var(--text-primary)]">{plan.name}</h2>
            <p className="mt-1 text-sm text-[var(--text-tertiary)]">{plan.description}</p>
            <p className="mt-3 text-3xl font-bold text-[var(--text-primary)]">
              {formatCurrencyValue(plan.price, plan.currency)}
              <span className="text-sm font-medium text-[var(--text-tertiary)]"> / {plan.interval === 'monthly' ? 'Month' : 'Year'}</span>
            </p>
          </div>
          <div className="flex flex-col items-start gap-3 sm:items-end">
            {subscription?.paymentMethod && (
              <p className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <CreditCard className="h-4 w-4 text-[var(--text-tertiary)]" /> {subscription.paymentMethod}
              </p>
            )}
            {subscription && (
              <p className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                <Calendar className="h-4 w-4 text-[var(--text-tertiary)]" /> Renews {formatDate(subscription.currentPeriodEnd)}
              </p>
            )}
            <Button leftIcon={<Sparkles className="h-4 w-4" />} onClick={() => document.getElementById('plans')?.scrollIntoView({ behavior: 'smooth' })}>
              Change plan
            </Button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-6 border-t border-[var(--border-primary)] bg-[var(--surface-secondary)] p-6 sm:grid-cols-2">
          <UsageMeter icon={Users} label="Users" used={usedUsers} limit={plan.limits.maxUsers} />
          <UsageMeter icon={LayoutTemplate} label="Templates" used={usedTemplates} limit={plan.limits.maxTemplates} />
          <UsageMeter icon={HardDrive} label="Asset storage (MB)" used={usedStorage} limit={plan.limits.maxAssetStorage} />
          <UsageMeter icon={PenTool} label="Active schedules" used={usedSchedules} limit={plan.limits.maxSchedules} />
        </div>
      </Card>

      <div id="plans">
        <h2 className="mb-4 text-lg font-semibold text-[var(--text-primary)]">Compare plans</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {plans.map((p) => {
            const isCurrent = p._id === plan._id;
            return (
              <Card
                key={p._id}
                className={cn(
                  'relative flex flex-col p-6',
                  p.isFeatured && !isCurrent && 'border-[var(--color-brand-500)] shadow-md ring-1 ring-[var(--color-brand-500)]/30'
                )}
              >
                {p.isFeatured && !isCurrent && (
                  <span className="absolute -top-3 left-6 rounded-full bg-[var(--color-brand-600)] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                    Most popular
                  </span>
                )}
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{p.name}</h3>
                <p className="mt-1 text-xs text-[var(--text-tertiary)]">{p.description}</p>
                <p className="mt-4 text-3xl font-bold text-[var(--text-primary)]">
                  {formatCurrencyValue(p.price, p.currency)}
                  <span className="text-sm font-medium text-[var(--text-tertiary)]"> / {p.interval === 'monthly' ? 'Month' : 'Year'}</span>
                </p>
                <ul className="mt-5 flex-1 space-y-2.5">
                  {p.features.map((f) => (
                    <li key={f.key} className={cn('flex items-center gap-2 text-sm', !f.included && 'text-[var(--text-muted)] line-through')}>
                      <Check className={cn('h-4 w-4 shrink-0', f.included ? 'text-[var(--color-success-500)]' : 'text-[var(--text-muted)]')} />
                      {f.label}
                    </li>
                  ))}
                </ul>
                <Button
                  className="mt-6 w-full"
                  variant={isCurrent ? 'outline' : 'default'}
                  disabled={isCurrent}
                  rightIcon={!isCurrent ? <ArrowRight className="h-4 w-4" /> : undefined}
                  onClick={() => setUpgradeTarget(p)}
                >
                  {isCurrent ? 'Current plan' : 'Choose plan'}
                </Button>
              </Card>
            );
          })}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Invoice history</CardTitle>
          <CardDescription>Download past invoices for your records.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-y border-[var(--border-primary)] bg-[var(--surface-secondary)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
                <tr>
                  <th className="px-6 py-3 font-medium">SR. No.</th>
                  <th className="px-6 py-3 font-medium">Date</th>
                  <th className="px-6 py-3 font-medium">Amount</th>
                  <th className="px-6 py-3 font-medium">Status</th>
                  <th className="px-6 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-primary)]">
                {invoices.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-14 text-center">
                      <p className="font-semibold text-[var(--text-primary)]">No records found.</p>
                      <p className="mt-1 text-sm text-[var(--text-tertiary)]">Invoices will appear here after your first payment.</p>
                    </td>
                  </tr>
                ) : (
                  invoices.map((inv, idx) => (
                    <tr key={inv._id} className="hover:bg-[var(--surface-secondary)]">
                      <td className="px-6 py-3 text-[var(--text-tertiary)]">{idx + 1}</td>
                      <td className="px-6 py-3 text-[var(--text-secondary)]">{formatDate(inv.paidAt ?? inv.createdAt)}</td>
                      <td className="px-6 py-3 font-medium text-[var(--text-primary)]">{formatCurrencyValue(inv.amount, inv.currency)}</td>
                      <td className="px-6 py-3">
                        <Badge variant={invoiceStatusVariant(inv.status)} size="sm" dot>
                          {inv.status.charAt(0).toUpperCase() + inv.status.slice(1)}
                        </Badge>
                      </td>
                      <td className="px-6 py-3 text-right">
                        <button title="Download invoice" className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-link)] hover:underline">
                          <Download className="h-3.5 w-3.5" /> Download
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={!!upgradeTarget} onOpenChange={(open) => !open && setUpgradeTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Switch to the {upgradeTarget?.name} plan</DialogTitle>
            <DialogDescription>
              You will be charged {upgradeTarget ? formatCurrencyValue(upgradeTarget.price, upgradeTarget.currency) : ''} per{' '}
              {upgradeTarget?.interval === 'monthly' ? 'Month' : 'Year'}, prorated for the remainder of this billing
              cycle.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[var(--text-primary)]">Coupon code</label>
            <Input
              placeholder="Enter Coupon Code"
              leftIcon={<Tag className="h-4 w-4" />}
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              maxLength={30}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setUpgradeTarget(null)}>
              Cancel
            </Button>
            <Button onClick={handleUpgrade}>Confirm and pay</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
