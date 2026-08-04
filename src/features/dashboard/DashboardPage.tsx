import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '@/store';
import {
  PenTool,
  Users,
  LayoutTemplate,
  Calendar,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Activity,
  Zap,
  BarChart3,
} from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon: React.ElementType;
  color: string;
}

function MetricCard({ label, value, change, trend, icon: Icon, color }: MetricCardProps) {
  return (
    <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5 transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        {change && (
          <div className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
            trend === 'up'
              ? 'bg-[var(--color-success-50)] text-[var(--color-success-700)]'
              : trend === 'down'
              ? 'bg-[var(--color-danger-50)] text-[var(--color-danger-700)]'
              : 'bg-[var(--bg-tertiary)] text-[var(--text-tertiary)]'
          }`}>
            {trend === 'up' && <TrendingUp className="h-3 w-3" />}
            {trend === 'down' && <TrendingDown className="h-3 w-3" />}
            {change}
          </div>
        )}
      </div>
      <div className="mt-4">
        <p className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">{value}</p>
        <p className="mt-0.5 text-sm text-[var(--text-tertiary)]">{label}</p>
      </div>
    </div>
  );
}

const recentActivity = [
  { id: '1', type: 'signature_deployed', description: 'Signature deployed for Sarah Chen', time: '2 minutes ago', icon: CheckCircle2, color: 'text-[var(--color-success-500)]' },
  { id: '2', type: 'user_invited', description: 'James Wilson was invited to the team', time: '15 minutes ago', icon: Users, color: 'text-[var(--color-brand-500)]' },
  { id: '3', type: 'template_created', description: 'New template "Q3 Campaign" created', time: '1 hour ago', icon: LayoutTemplate, color: 'text-[var(--color-accent-500)]' },
  { id: '4', type: 'schedule_started', description: 'Campaign "Summer Refresh" is now active', time: '2 hours ago', icon: Calendar, color: 'text-[var(--color-warning-500)]' },
  { id: '5', type: 'signature_updated', description: 'Bulk signature update for Marketing team', time: '3 hours ago', icon: PenTool, color: 'text-[var(--color-brand-400)]' },
];

const quickActions = [
  { label: 'Create Signature', path: '/app/signatures/new', icon: PenTool, description: 'Build a new email signature' },
  { label: 'Browse Templates', path: '/app/templates', icon: LayoutTemplate, description: 'Explore signature templates' },
  { label: 'Invite Users', path: '/app/users', icon: Users, description: 'Add team members' },
  { label: 'View Analytics', path: '/app/analytics', icon: BarChart3, description: 'Check adoption metrics' },
];

export default function DashboardPage() {
  const { user } = useAppSelector((state) => state.auth);
  const [timeRange] = useState('7d');

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
            {greeting()}, {user?.firstName || 'there'}
          </h1>
          <p className="mt-1 text-[var(--text-tertiary)]">
            Here's what's happening with your signatures today.
          </p>
        </div>
        <Link
          to="/app/signatures/new"
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--color-brand-600)] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[var(--color-brand-700)]"
        >
          <Plus className="h-4 w-4" />
          New Signature
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Total Signatures"
          value="47"
          change="+12%"
          trend="up"
          icon={PenTool}
          color="bg-[var(--color-brand-600)]"
        />
        <MetricCard
          label="Deployed"
          value="38"
          change="+8%"
          trend="up"
          icon={CheckCircle2}
          color="bg-[var(--color-success-600)]"
        />
        <MetricCard
          label="Adoption Rate"
          value="81%"
          change="+5%"
          trend="up"
          icon={TrendingUp}
          color="bg-[var(--color-accent-600)]"
        />
        <MetricCard
          label="Active Users"
          value="156"
          change="+23"
          trend="up"
          icon={Users}
          color="bg-[var(--color-warning-600)]"
        />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-primary)] p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[var(--text-primary)]">Deployment Activity</h2>
              <p className="text-sm text-[var(--text-tertiary)]">Signatures deployed over time</p>
            </div>
            <div className="flex gap-1 rounded-lg bg-[var(--bg-secondary)] p-1">
              {['7d', '30d', '90d'].map((range) => (
                <button
                  key={range}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    timeRange === range
                      ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                  }`}
                >
                  {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex h-48 items-end gap-2 sm:gap-3">
            {[12, 18, 15, 22, 28, 24, 32].map((value, i) => (
              <div key={i} className="flex flex-1 flex-col items-center gap-2">
                <div
                  className="w-full rounded-lg bg-gradient-to-t from-[var(--color-brand-600)] to-[var(--color-brand-400)] transition-all hover:opacity-80"
                  style={{ height: `${(value / 35) * 100}%` }}
                />
                <span className="text-[10px] text-[var(--text-muted)]">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-primary)] p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Recent Activity</h2>
            <Link
              to="/app/analytics"
              className="text-xs font-medium text-[var(--text-link)] hover:underline"
            >
              View all
            </Link>
          </div>

          <div className="space-y-4">
            {recentActivity.map((activity) => {
              const Icon = activity.icon;
              return (
                <div key={activity.id} className="flex gap-3">
                  <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${activity.color}`} />
                  <div className="min-w-0">
                    <p className="text-sm text-[var(--text-primary)] leading-snug">{activity.description}</p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      <Clock className="mr-1 inline h-3 w-3" />
                      {activity.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[var(--text-primary)]">Quick Actions</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.path}
                to={action.path}
                className="group flex items-start gap-4 rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-primary)] p-5 transition-all hover:border-[var(--color-brand-300)] hover:shadow-md"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-tertiary)] text-[var(--text-secondary)] transition-colors group-hover:bg-[var(--color-brand-50)] group-hover:text-[var(--color-brand-600)]">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-medium text-[var(--text-primary)] group-hover:text-[var(--color-brand-700)]">
                    {action.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{action.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-primary)] p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Signature Status</h2>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Active', count: 38, total: 47, color: 'bg-[var(--color-success-500)]' },
              { label: 'Draft', count: 6, total: 47, color: 'bg-[var(--color-warning-500)]' },
              { label: 'Archived', count: 3, total: 47, color: 'bg-[var(--bg-tertiary)]' },
            ].map((status) => (
              <div key={status.label}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="text-[var(--text-secondary)]">{status.label}</span>
                  <span className="font-medium text-[var(--text-primary)]">{status.count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-[var(--bg-tertiary)]">
                  <div
                    className={`h-full rounded-full ${status.color} transition-all`}
                    style={{ width: `${(status.count / status.total) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-primary)] p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Upcoming Campaigns</h2>
            <Link
              to="/app/schedules"
              className="text-xs font-medium text-[var(--text-link)] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {[
              { name: 'Summer Refresh', date: 'Starts 15 Aug 2026', status: 'Scheduled', statusColor: 'text-[var(--color-warning-600)] bg-[var(--color-warning-50)]' },
              { name: 'New Branding Rollout', date: 'Starts 1 Sep 2026', status: 'Draft', statusColor: 'text-[var(--text-tertiary)] bg-[var(--bg-tertiary)]' },
              { name: 'Holiday Signatures', date: 'Starts 15 Dec 2026', status: 'Scheduled', statusColor: 'text-[var(--color-warning-600)] bg-[var(--color-warning-50)]' },
            ].map((campaign) => (
              <div
                key={campaign.name}
                className="flex items-center justify-between rounded-xl border border-[var(--border-primary)] bg-[var(--bg-secondary)] p-4"
              >
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{campaign.name}</p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">{campaign.date}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${campaign.statusColor}`}>
                  {campaign.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
