import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  CreditCard,
  Tag,
  ScrollText,
  BarChart3,
  Search,
  X,
  Plus,
  Ban,
  Trash2,
  TrendingUp,
  Users,
  PenTool,
  DollarSign,
  Percent,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { SelectField } from '@/components/ui/Select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/Dialog';
import type { AuditLog, Company, Coupon, Plan } from '@/types';
import { cn, formatDate, formatDateTime } from '@/lib/utils';

type Tab = 'companies' | 'plans' | 'coupons' | 'audit' | 'stats';

const TABS: { key: Tab; label: string; icon: React.ElementType }[] = [
  { key: 'companies', label: 'Companies', icon: Building2 },
  { key: 'plans', label: 'Plans', icon: CreditCard },
  { key: 'coupons', label: 'Coupons', icon: Tag },
  { key: 'audit', label: 'Audit Logs', icon: ScrollText },
  { key: 'stats', label: 'Platform Stats', icon: BarChart3 },
];

const MOCK_COMPANIES: Company[] = [
  { _id: 'c1', name: 'Acme Corporation', slug: 'acme', domain: 'acme.com', branding: { primaryColor: '#2563eb' }, plan: 'Growth', settings: { autoAssignSignature: true, allowUserEditing: false, enforceSignature: true }, userCount: 128, status: 'active', createdAt: '2025-06-01T09:00:00Z', updatedAt: '2026-07-20T09:00:00Z' },
  { _id: 'c2', name: 'Northwind Traders', slug: 'northwind', domain: 'northwind.io', branding: { primaryColor: '#16a34a' }, plan: 'Starter', settings: { autoAssignSignature: true, allowUserEditing: true, enforceSignature: false }, userCount: 22, status: 'trial', trialEndsAt: '2026-08-18T09:00:00Z', createdAt: '2026-07-25T09:00:00Z', updatedAt: '2026-07-25T09:00:00Z' },
  { _id: 'c3', name: 'Globex Industries', slug: 'globex', domain: 'globex.com', branding: { primaryColor: '#7c3aed' }, plan: 'Scale', settings: { autoAssignSignature: true, allowUserEditing: false, enforceSignature: true }, userCount: 640, status: 'active', createdAt: '2024-11-12T09:00:00Z', updatedAt: '2026-06-30T09:00:00Z' },
  { _id: 'c4', name: 'Initech LLC', slug: 'initech', domain: 'initech.com', branding: { primaryColor: '#f59e0b' }, plan: 'Starter', settings: { autoAssignSignature: false, allowUserEditing: true, enforceSignature: false }, userCount: 9, status: 'suspended', createdAt: '2025-03-04T09:00:00Z', updatedAt: '2026-05-11T09:00:00Z' },
];

const MOCK_PLANS: Plan[] = [
  { _id: 'p1', name: 'Starter', slug: 'starter', price: 1900, currency: 'USD', interval: 'monthly', features: [], limits: { maxUsers: 25, maxSignatures: 25, maxTemplates: 10, maxAssetStorage: 1024, maxSchedules: 0 }, isActive: true, isFeatured: false, sortOrder: 1, createdAt: '2025-01-01T09:00:00Z' },
  { _id: 'p2', name: 'Growth', slug: 'growth', price: 4900, currency: 'USD', interval: 'monthly', features: [], limits: { maxUsers: 150, maxSignatures: 150, maxTemplates: 50, maxAssetStorage: 5120, maxSchedules: 10 }, isActive: true, isFeatured: true, sortOrder: 2, createdAt: '2025-01-01T09:00:00Z' },
  { _id: 'p3', name: 'Scale', slug: 'scale', price: 12900, currency: 'USD', interval: 'monthly', features: [], limits: { maxUsers: 999999, maxSignatures: 999999, maxTemplates: 999, maxAssetStorage: 51200, maxSchedules: 999 }, isActive: true, isFeatured: false, sortOrder: 3, createdAt: '2025-01-01T09:00:00Z' },
];

const MOCK_COUPONS: Coupon[] = [
  { _id: 'co1', code: 'WELCOME20', description: 'New customer discount', discountType: 'percentage', discountValue: 20, maxUses: 500, usedCount: 214, validFrom: '2026-01-01T00:00:00Z', validUntil: '2026-12-31T00:00:00Z', isActive: true, createdAt: '2026-01-01T09:00:00Z' },
  { _id: 'co2', code: 'PARTNER50', description: 'Partner referral', discountType: 'fixed', discountValue: 50, maxUses: 100, usedCount: 41, validFrom: '2026-03-01T00:00:00Z', validUntil: '2026-09-30T00:00:00Z', isActive: true, createdAt: '2026-03-01T09:00:00Z' },
  { _id: 'co3', code: 'LEGACY10', description: 'Expired legacy code', discountType: 'percentage', discountValue: 10, maxUses: 1000, usedCount: 998, validFrom: '2025-01-01T00:00:00Z', validUntil: '2026-01-01T00:00:00Z', isActive: false, createdAt: '2025-01-01T09:00:00Z' },
];

const MOCK_AUDIT_LOGS: AuditLog[] = [
  { _id: 'al1', action: 'company.suspend', resource: 'Company', resourceId: 'c4', userId: 'super_admin', companyId: 'c4', ipAddress: '82.14.20.11', createdAt: '2026-05-11T09:00:00Z' },
  { _id: 'al2', action: 'plan.update', resource: 'Plan', resourceId: 'p2', userId: 'super_admin', companyId: '', ipAddress: '82.14.20.11', createdAt: '2026-06-02T09:00:00Z' },
  { _id: 'al3', action: 'coupon.create', resource: 'Coupon', resourceId: 'co2', userId: 'super_admin', companyId: '', ipAddress: '82.14.20.11', createdAt: '2026-03-01T09:00:00Z' },
  { _id: 'al4', action: 'user.delete', resource: 'User', resourceId: 'u9', userId: 'admin_c1', companyId: 'c1', ipAddress: '90.198.4.2', createdAt: '2026-07-18T09:00:00Z' },
];

const MOCK_STATS = {
  totalCompanies: 214,
  activeCompanies: 182,
  trialCompanies: 24,
  totalUsers: 9820,
  totalSignatures: 8940,
  totalRevenue: 482000,
  mrr: 41200,
  churnRate: 2.1,
};

function money(cents: number) {
  return `$${(cents / 100).toLocaleString('en-GB', { maximumFractionDigits: 0 })}`;
}

function companyStatusVariant(status: Company['status']) {
  switch (status) {
    case 'active':
      return 'success' as const;
    case 'trial':
      return 'info' as const;
    case 'suspended':
      return 'danger' as const;
    default:
      return 'default' as const;
  }
}

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('companies');
  const [isLoading, setIsLoading] = useState(true);

  const [companies, setCompanies] = useState<Company[]>([]);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [stats, setStats] = useState(MOCK_STATS);

  const [search, setSearch] = useState('');
  const [suspendTarget, setSuspendTarget] = useState<Company | null>(null);
  const [couponOpen, setCouponOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [couponValue, setCouponValue] = useState('');
  const [couponType, setCouponType] = useState<'percentage' | 'fixed'>('percentage');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const svc = await import('@/services/admin.service');
        const [companiesRes, plansRes, couponsRes, auditRes, statsRes] = await Promise.all([
          svc.getCompanies({ limit: 50 }),
          svc.getPlans(),
          svc.getCoupons({ limit: 50 }),
          svc.getAuditLogs({ limit: 50 }),
          svc.getPlatformStats(),
        ]);
        if (active) {
          setCompanies(companiesRes.data);
          setPlans(plansRes);
          setCoupons(couponsRes.data);
          setAuditLogs(auditRes.data);
          setStats(statsRes);
        }
      } catch {
        if (active) {
          setCompanies(MOCK_COMPANIES);
          setPlans(MOCK_PLANS);
          setCoupons(MOCK_COUPONS);
          setAuditLogs(MOCK_AUDIT_LOGS);
          setStats(MOCK_STATS);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filteredCompanies = useMemo(
    () => companies.filter((c) => !search || c.name.toLowerCase().includes(search.toLowerCase())),
    [companies, search]
  );

  const handleSuspend = async () => {
    if (!suspendTarget) return;
    try {
      const { suspendCompany } = await import('@/services/admin.service');
      await suspendCompany(suspendTarget._id);
    } catch {
      // demo mode — no backend available
    } finally {
      setCompanies((prev) => prev.map((c) => (c._id === suspendTarget._id ? { ...c, status: 'suspended' } : c)));
      setSuspendTarget(null);
    }
  };

  const handleCreateCoupon = async () => {
    try {
      const { createCoupon } = await import('@/services/admin.service');
      const created = await createCoupon({
        code: couponCode,
        discountType: couponType,
        discountValue: Number(couponValue),
        maxUses: 100,
        validFrom: new Date().toISOString(),
        validUntil: new Date(Date.now() + 90 * 86400000).toISOString(),
      });
      setCoupons((prev) => [created, ...prev]);
    } catch {
      setCoupons((prev) => [
        {
          _id: `co${Date.now()}`,
          code: couponCode,
          discountType: couponType,
          discountValue: Number(couponValue) || 0,
          maxUses: 100,
          usedCount: 0,
          validFrom: new Date().toISOString(),
          validUntil: new Date(Date.now() + 90 * 86400000).toISOString(),
          isActive: true,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    } finally {
      setCouponOpen(false);
      setCouponCode('');
      setCouponValue('');
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">Administration</h1>
        <p className="mt-1.5 text-sm text-[var(--text-tertiary)]">
          Platform-wide controls for companies, plans, promotions, and system activity.
        </p>
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-[var(--border-primary)]">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'relative flex shrink-0 items-center gap-2 px-4 py-3 text-sm font-medium transition-colors',
                tab === t.key ? 'text-[var(--text-primary)]' : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
              )}
            >
              <Icon className="h-4 w-4" />
              {t.label}
              {tab === t.key && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-[var(--color-brand-600)]" />}
            </button>
          );
        })}
      </div>

      {tab === 'companies' && (
        <div className="space-y-4">
          <div className="relative max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search companies"
              className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] pl-9 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]"
            />
            {search && (
              <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="border-b border-[var(--border-primary)] bg-[var(--surface-secondary)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
                  <tr>
                    <th className="px-4 py-3 font-medium">SR. No.</th>
                    <th className="px-4 py-3 font-medium">Company</th>
                    <th className="px-4 py-3 font-medium">Plan</th>
                    <th className="px-4 py-3 font-medium">Users</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-primary)]">
                  {isLoading ? (
                    Array.from({ length: 4 }).map((_, i) => (
                      <tr key={i}>
                        <td colSpan={7} className="px-4 py-3">
                          <div className="h-8 animate-pulse rounded bg-[var(--bg-tertiary)]" />
                        </td>
                      </tr>
                    ))
                  ) : filteredCompanies.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-14 text-center">
                        <p className="font-semibold text-[var(--text-primary)]">No records found.</p>
                      </td>
                    </tr>
                  ) : (
                    filteredCompanies.map((c, idx) => (
                      <tr key={c._id} className="hover:bg-[var(--surface-secondary)]">
                        <td className="px-4 py-3 text-[var(--text-tertiary)]">{idx + 1}</td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-[var(--text-primary)]">{c.name}</p>
                          <p className="text-xs text-[var(--text-tertiary)]">{c.domain}</p>
                        </td>
                        <td className="px-4 py-3 text-[var(--text-secondary)]">{typeof c.plan === 'string' ? c.plan : c.plan.name}</td>
                        <td className="px-4 py-3 text-[var(--text-secondary)]">{c.userCount}</td>
                        <td className="px-4 py-3">
                          <Badge variant={companyStatusVariant(c.status)} size="sm" dot>
                            {c.status.charAt(0).toUpperCase() + c.status.slice(1)}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-[var(--text-secondary)]">{formatDate(c.createdAt)}</td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={c.status === 'suspended'}
                            leftIcon={<Ban className="h-3.5 w-3.5" />}
                            onClick={() => setSuspendTarget(c)}
                          >
                            Suspend
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {tab === 'plans' && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {plans.map((p) => (
            <Card key={p._id} className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-[var(--text-primary)]">{p.name}</h3>
                <Badge variant={p.isActive ? 'success' : 'default'} size="sm" dot>
                  {p.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
                {money(p.price)}
                <span className="text-sm font-medium text-[var(--text-tertiary)]"> / {p.interval === 'monthly' ? 'Month' : 'Year'}</span>
              </p>
              <div className="mt-4 space-y-1.5 text-xs text-[var(--text-tertiary)]">
                <p>Users: {p.limits.maxUsers >= 99999 ? 'Unlimited' : p.limits.maxUsers.toLocaleString('en-GB')}</p>
                <p>Templates: {p.limits.maxTemplates >= 999 ? 'Unlimited' : p.limits.maxTemplates}</p>
                <p>Schedules: {p.limits.maxSchedules >= 999 ? 'Unlimited' : p.limits.maxSchedules}</p>
              </div>
              <Button variant="outline" size="sm" className="mt-5 w-full">
                Edit plan
              </Button>
            </Card>
          ))}
        </div>
      )}

      {tab === 'coupons' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCouponOpen(true)}>
              New coupon
            </Button>
          </div>
          <Card className="overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-[var(--border-primary)] bg-[var(--surface-secondary)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
                  <tr>
                    <th className="px-4 py-3 font-medium">SR. No.</th>
                    <th className="px-4 py-3 font-medium">Code</th>
                    <th className="px-4 py-3 font-medium">Discount</th>
                    <th className="px-4 py-3 font-medium">Usage</th>
                    <th className="px-4 py-3 font-medium">Valid until</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-primary)]">
                  {coupons.map((c, idx) => (
                    <tr key={c._id} className="hover:bg-[var(--surface-secondary)]">
                      <td className="px-4 py-3 text-[var(--text-tertiary)]">{idx + 1}</td>
                      <td className="px-4 py-3 font-mono font-medium text-[var(--text-primary)]">{c.code}</td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        {c.discountType === 'percentage' ? `${c.discountValue}%` : `$${c.discountValue}`} off
                      </td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        {c.usedCount.toLocaleString('en-GB')} / {c.maxUses.toLocaleString('en-GB')}
                      </td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">{formatDate(c.validUntil)}</td>
                      <td className="px-4 py-3">
                        <Badge variant={c.isActive ? 'success' : 'default'} size="sm" dot>
                          {c.isActive ? 'Active' : 'Expired'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button title="Delete coupon" className="text-[var(--text-tertiary)] hover:text-[var(--color-danger-600)]">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {tab === 'audit' && (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[var(--border-primary)] bg-[var(--surface-secondary)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
                <tr>
                  <th className="px-4 py-3 font-medium">SR. No.</th>
                  <th className="px-4 py-3 font-medium">Action</th>
                  <th className="px-4 py-3 font-medium">Resource</th>
                  <th className="px-4 py-3 font-medium">Performed by</th>
                  <th className="px-4 py-3 font-medium">IP Address</th>
                  <th className="px-4 py-3 font-medium">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-primary)]">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-14 text-center text-[var(--text-primary)]">
                      No records found.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log, idx) => (
                    <tr key={log._id} className="hover:bg-[var(--surface-secondary)]">
                      <td className="px-4 py-3 text-[var(--text-tertiary)]">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" size="sm">
                          {log.action}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">
                        {log.resource} · {log.resourceId}
                      </td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">{log.userId}</td>
                      <td className="px-4 py-3 font-mono text-xs text-[var(--text-secondary)]">{log.ipAddress ?? '—'}</td>
                      <td className="px-4 py-3 text-[var(--text-secondary)]">{formatDateTime(log.createdAt)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === 'stats' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Building2, label: 'Total companies', value: stats.totalCompanies.toLocaleString('en-GB') },
            { icon: TrendingUp, label: 'Active companies', value: stats.activeCompanies.toLocaleString('en-GB') },
            { icon: Users, label: 'Trial companies', value: stats.trialCompanies.toLocaleString('en-GB') },
            { icon: Users, label: 'Total users', value: stats.totalUsers.toLocaleString('en-GB') },
            { icon: PenTool, label: 'Total signatures', value: stats.totalSignatures.toLocaleString('en-GB') },
            { icon: DollarSign, label: 'Total revenue', value: money(stats.totalRevenue) },
            { icon: DollarSign, label: 'Monthly recurring revenue', value: money(stats.mrr) },
            { icon: Percent, label: 'Churn rate', value: `${stats.churnRate}%` },
          ].map((s) => (
            <Card key={s.label} className="p-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand-50)] text-[var(--color-brand-600)] dark:bg-[var(--color-brand-950)]">
                <s.icon className="h-4 w-4" />
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)]">{s.value}</p>
              <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{s.label}</p>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!suspendTarget} onOpenChange={(open) => !open && setSuspendTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Suspend company</DialogTitle>
            <DialogDescription>
              Are you sure you want to suspend {suspendTarget?.name}? All users in this organisation will
              immediately lose access.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSuspendTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleSuspend}>
              Suspend company
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={couponOpen}
        onOpenChange={(open) => {
          setCouponOpen(open);
          if (!open) {
            setCouponCode('');
            setCouponValue('');
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New coupon</DialogTitle>
            <DialogDescription>Create a discount code for new or existing subscriptions.</DialogDescription>
          </DialogHeader>
          <div className="space-y-5">
            <Input label="Coupon Code" required placeholder="Enter Coupon Code" maxLength={20} value={couponCode} onChange={(e) => setCouponCode(e.target.value.toUpperCase())} />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <SelectField
                label="Discount type"
                required
                value={couponType}
                onValueChange={(v) => setCouponType(v as 'percentage' | 'fixed')}
                options={[
                  { value: 'percentage', label: 'Percentage' },
                  { value: 'fixed', label: 'Fixed amount' },
                ]}
              />
              <Input
                label="Discount value"
                required
                type="number"
                min={0}
                placeholder="Enter Discount Value"
                value={couponValue}
                onChange={(e) => setCouponValue(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCouponOpen(false)}>
              Cancel
            </Button>
            <Button disabled={!couponCode || !couponValue} onClick={handleCreateCoupon}>
              Create coupon
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
