import { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import {
  Users,
  PenTool,
  TrendingUp,
  TrendingDown,
  Calendar,
  Activity as ActivityIcon,
  UserPlus,
  Rocket,
  Edit3,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { SelectField } from '@/components/ui/Select';
import type { ActivityItem, DashboardStats, TrendData } from '@/types';
import { formatNumber, formatRelativeTime } from '@/lib/utils';

const RANGE_OPTIONS = [
  { value: '7', label: 'Last 7 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
];

function buildMockTrend(days: number): TrendData[] {
  const points: TrendData[] = [];
  const now = new Date('2026-08-04T00:00:00Z');
  let base = 58;
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    base += Math.sin(i / 4) * 1.4 + 0.35;
    points.push({ date: d.toISOString(), value: Math.max(40, Math.min(96, Math.round(base))) });
  }
  return points;
}

const MOCK_ACTIVITY: ActivityItem[] = [
  { _id: 'a1', type: 'signature_deployed', description: 'Executive Classic deployed to 12 new hires', userName: 'System', timestamp: '2026-08-04T07:12:00Z' },
  { _id: 'a2', type: 'user_invited', description: 'Amelia Ford invited 3 teammates', userName: 'Amelia Ford', timestamp: '2026-08-03T15:40:00Z' },
  { _id: 'a3', type: 'template_updated', description: 'Sales Banner template updated', userName: 'Noah Patel', timestamp: '2026-08-03T11:05:00Z' },
  { _id: 'a4', type: 'schedule_started', description: 'Q3 sales campaign banner schedule went live', userName: 'System', timestamp: '2026-08-02T09:00:00Z' },
  { _id: 'a5', type: 'user_invited', description: 'Lucas Bennett invited 1 teammate', userName: 'Lucas Bennett', timestamp: '2026-08-01T13:22:00Z' },
];

const activityIcon: Record<string, React.ElementType> = {
  signature_deployed: Rocket,
  user_invited: UserPlus,
  template_updated: Edit3,
  schedule_started: Calendar,
};

const STATUS_ORDER: { key: string; label: string; color: string }[] = [
  { key: 'active', label: 'Active', color: 'var(--color-brand-600)' },
  { key: 'draft', label: 'Draft', color: 'var(--color-warning-500)' },
  { key: 'archived', label: 'Archived', color: 'var(--text-muted)' },
];

function KpiCard({
  icon: Icon,
  label,
  value,
  delta,
  positive,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  delta: string;
  positive: boolean;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-brand-50)] text-[var(--color-brand-600)] dark:bg-[var(--color-brand-950)]">
          <Icon className="h-4 w-4" />
        </div>
        <span
          className={`flex items-center gap-0.5 text-xs font-medium ${
            positive ? 'text-[var(--color-success-600)]' : 'text-[var(--color-danger-600)]'
          }`}
        >
          {positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {delta}
        </span>
      </div>
      <p className="mt-3 text-2xl font-bold tracking-tight text-[var(--text-primary)]">{value}</p>
      <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{label}</p>
    </Card>
  );
}

function ChartTooltip({ active, payload, label, suffix = '' }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-elevated)] px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-medium text-[var(--text-primary)]">{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} className="text-[var(--text-secondary)]">
          {p.name ?? p.dataKey}: <span className="font-semibold text-[var(--text-primary)]">{p.value}{suffix}</span>
        </p>
      ))}
    </div>
  );
}

export default function AnalyticsPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [range, setRange] = useState('30');
  const [activity, setActivity] = useState<ActivityItem[]>([]);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { getDashboardStats } = await import('@/services/analytics.service');
        const data = await getDashboardStats();
        if (active) setStats(data);
      } catch {
        if (active) {
          setStats({
            summary: {
              totalUsers: 128,
              activeUsers: 104,
              totalSignatures: 128,
              deployedSignatures: 118,
              adoptionRate: 82,
              templates: 12,
              activeSchedules: 3,
              recentActivity: [],
              trends: [],
            },
            signaturesByStatus: [
              { status: 'active', count: 118 },
              { status: 'draft', count: 7 },
              { status: 'archived', count: 3 },
            ],
            usersByRole: [
              { role: 'company_admin', count: 4 },
              { role: 'manager', count: 14 },
              { role: 'user', count: 110 },
            ],
            deploymentsOverTime: [],
            topTemplates: [],
          });
        }
      } finally {
        if (active) setIsLoading(false);
      }
      try {
        const { getActivityLog } = await import('@/services/analytics.service');
        const res = await getActivityLog({ limit: 8 });
        if (active) setActivity(res.data);
      } catch {
        if (active) setActivity(MOCK_ACTIVITY);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const trend = useMemo(() => buildMockTrend(Number(range)), [range]);
  const chartData = trend.map((t) => ({
    date: new Date(t.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
    rate: t.value,
  }));

  const statusData = (stats?.signaturesByStatus ?? []).map((s) => {
    const meta = STATUS_ORDER.find((o) => o.key === s.status);
    return { name: meta?.label ?? s.status, count: s.count, color: meta?.color ?? 'var(--text-muted)' };
  });

  return (
    <div className="mx-auto max-w-[1400px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">Analytics</h1>
          <p className="mt-1.5 text-sm text-[var(--text-tertiary)]">
            Adoption, deployment, and engagement across your signature programme.
          </p>
        </div>
        <div className="w-full sm:w-48">
          <SelectField value={range} onValueChange={setRange} options={RANGE_OPTIONS} />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-[var(--bg-tertiary)]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <KpiCard icon={Users} label="Total users" value={formatNumber(stats!.summary.totalUsers)} delta="4.2%" positive />
          <KpiCard icon={PenTool} label="Deployed signatures" value={formatNumber(stats!.summary.deployedSignatures)} delta="2.8%" positive />
          <KpiCard icon={TrendingUp} label="Adoption rate" value={`${stats!.summary.adoptionRate}%`} delta="1.1%" positive />
          <KpiCard icon={Calendar} label="Active schedules" value={formatNumber(stats!.summary.activeSchedules)} delta="0.4%" positive={false} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Adoption rate over time</CardTitle>
            <CardDescription>Share of active users with a deployed signature.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-72 animate-pulse rounded-xl bg-[var(--bg-tertiary)]" />
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="adoptionFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-brand-500)" stopOpacity={0.22} />
                        <stop offset="100%" stopColor="var(--color-brand-500)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid vertical={false} stroke="var(--border-primary)" strokeOpacity={0.6} />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }}
                      axisLine={{ stroke: 'var(--border-primary)' }}
                      tickLine={false}
                      interval="preserveStartEnd"
                      minTickGap={24}
                    />
                    <YAxis
                      tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }}
                      axisLine={false}
                      tickLine={false}
                      width={36}
                      domain={[0, 100]}
                    />
                    <Tooltip content={<ChartTooltip suffix="%" />} cursor={{ stroke: 'var(--border-secondary)', strokeWidth: 1 }} />
                    <Area
                      type="monotone"
                      dataKey="rate"
                      name="Adoption"
                      stroke="var(--color-brand-600)"
                      strokeWidth={2}
                      fill="url(#adoptionFill)"
                      dot={false}
                      activeDot={{ r: 4, strokeWidth: 2, stroke: 'var(--surface-primary)' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Signatures by status</CardTitle>
            <CardDescription>Current distribution across your organisation.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-72 animate-pulse rounded-xl bg-[var(--bg-tertiary)]" />
            ) : (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={statusData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }} barCategoryGap="32%">
                    <CartesianGrid vertical={false} stroke="var(--border-primary)" strokeOpacity={0.6} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} axisLine={{ stroke: 'var(--border-primary)' }} tickLine={false} />
                    <YAxis tick={{ fontSize: 11, fill: 'var(--text-tertiary)' }} axisLine={false} tickLine={false} width={30} />
                    <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--bg-tertiary)' }} />
                    <Bar dataKey="count" name="Signatures" radius={[4, 4, 0, 0]} maxBarSize={56}>
                      {statusData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
              {STATUS_ORDER.map((s) => (
                <span key={s.key} className="flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: s.color }} />
                  {s.label}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>The latest signature, user, and template events across your organisation.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 animate-pulse rounded-lg bg-[var(--bg-tertiary)]" />
              ))}
            </div>
          ) : activity.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <ActivityIcon className="mb-3 h-8 w-8 text-[var(--text-tertiary)]" />
              <p className="text-sm font-medium text-[var(--text-primary)]">No records found.</p>
              <p className="text-xs text-[var(--text-tertiary)]">Activity will appear here as your team uses SignaturePro.</p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--border-primary)]">
              {activity.map((item) => {
                const Icon = activityIcon[item.type] ?? Clock;
                return (
                  <li key={item._id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--bg-tertiary)] text-[var(--text-tertiary)]">
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm text-[var(--text-primary)]">{item.description}</p>
                      <p className="text-xs text-[var(--text-tertiary)]">
                        {item.userName ?? 'System'} · {formatRelativeTime(item.timestamp)}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
