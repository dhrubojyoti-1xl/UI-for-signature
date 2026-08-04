import { useEffect, useMemo, useState } from 'react';
import {
  BellOff,
  CheckCheck,
  Info,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Trash2,
  Circle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { cn, formatRelativeTime } from '@/lib/utils';
import type { Notification } from '@/types';

const MOCK_NOTIFICATIONS: Notification[] = [
  { _id: 'n1', userId: 'u1', title: 'Signature deployed', message: 'Executive Classic was deployed to 12 new hires in Sales.', type: 'success', category: 'Signatures', isRead: false, createdAt: '2026-08-04T07:12:00Z' },
  { _id: 'n2', userId: 'u1', title: 'Schedule going live soon', message: 'Q3 sales campaign banner starts in 3 days.', type: 'info', category: 'Schedules', isRead: false, createdAt: '2026-08-03T16:00:00Z' },
  { _id: 'n3', userId: 'u1', title: 'Payment failed', message: 'We could not process your card ending in 4242. Update your payment method to avoid service interruption.', type: 'error', category: 'Billing', isRead: false, createdAt: '2026-08-02T09:30:00Z' },
  { _id: 'n4', userId: 'u1', title: 'Storage nearing limit', message: 'Your asset library is at 85% of its 5 GB storage limit.', type: 'warning', category: 'Assets', isRead: true, createdAt: '2026-08-01T12:00:00Z' },
  { _id: 'n5', userId: 'u1', title: '3 teammates invited', message: 'Amelia Ford invited 3 new teammates to join the organisation.', type: 'info', category: 'Users', isRead: true, createdAt: '2026-07-30T10:15:00Z' },
  { _id: 'n6', userId: 'u1', title: 'Template updated', message: 'Sales Banner template was updated by Noah Patel.', type: 'success', category: 'Templates', isRead: true, createdAt: '2026-07-28T14:45:00Z' },
];

const CATEGORIES = ['All', 'Signatures', 'Schedules', 'Billing', 'Assets', 'Users', 'Templates'];

const typeMeta: Record<Notification['type'], { icon: React.ElementType; color: string; bg: string }> = {
  info: { icon: Info, color: 'text-[var(--color-brand-600)]', bg: 'bg-[var(--color-brand-50)] dark:bg-[var(--color-brand-950)]' },
  success: { icon: CheckCircle2, color: 'text-[var(--color-success-600)]', bg: 'bg-[var(--color-success-50)] dark:bg-[var(--color-success-500)]/10' },
  warning: { icon: AlertTriangle, color: 'text-[var(--color-warning-600)]', bg: 'bg-[var(--color-warning-50)] dark:bg-[var(--color-warning-500)]/10' },
  error: { icon: XCircle, color: 'text-[var(--color-danger-600)]', bg: 'bg-[var(--color-danger-50)] dark:bg-[var(--color-danger-500)]/10' },
};

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { getAll } = await import('@/services/notifications.service');
        const res = await getAll({ limit: 50 });
        if (active) setNotifications(res.data);
      } catch {
        if (active) setNotifications(MOCK_NOTIFICATIONS);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      const matchesCategory = category === 'All' || n.category === category;
      const matchesFilter = filter === 'all' || !n.isRead;
      return matchesCategory && matchesFilter;
    });
  }, [notifications, category, filter]);

  const markAllRead = async () => {
    try {
      const { markAllAsRead } = await import('@/services/notifications.service');
      await markAllAsRead();
    } catch {
      // demo mode — no backend available
    } finally {
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    }
  };

  const markRead = async (id: string) => {
    try {
      const { markAsRead } = await import('@/services/notifications.service');
      await markAsRead(id);
    } catch {
      // demo mode — no backend available
    } finally {
      setNotifications((prev) => prev.map((n) => (n._id === id ? { ...n, isRead: true } : n)));
    }
  };

  const remove = async (id: string) => {
    try {
      const { deleteNotification } = await import('@/services/notifications.service');
      await deleteNotification(id);
    } catch {
      // demo mode — no backend available
    } finally {
      setNotifications((prev) => prev.filter((n) => n._id !== id));
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Notifications
            {unreadCount > 0 && (
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[var(--color-brand-600)] px-1.5 text-xs font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-tertiary)]">Stay on top of signature, billing, and team updates.</p>
        </div>
        <Button variant="outline" leftIcon={<CheckCheck className="h-4 w-4" />} disabled={unreadCount === 0} onClick={markAllRead}>
          Mark all as read
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 overflow-x-auto pb-1">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={cn(
                'shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors',
                category === c
                  ? 'bg-[var(--color-brand-600)] text-white'
                  : 'bg-[var(--surface-secondary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
              )}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 self-start rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-1">
          {(['all', 'unread'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                'rounded-[var(--radius-sm)] px-3 py-1.5 text-xs font-medium capitalize transition-colors',
                filter === f ? 'bg-[var(--bg-tertiary)] text-[var(--text-primary)]' : 'text-[var(--text-tertiary)]'
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-2xl bg-[var(--bg-tertiary)]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-primary)] bg-[var(--surface-secondary)] px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-tertiary)]">
            <BellOff className="h-6 w-6 text-[var(--text-tertiary)]" />
          </div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            {filter === 'unread' ? "You're all caught up." : 'No records found.'}
          </h3>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-tertiary)]">
            {filter === 'unread'
              ? 'There are no unread notifications right now.'
              : 'No notifications match this category yet. Check back soon.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((n) => {
            const meta = typeMeta[n.type];
            const Icon = meta.icon;
            return (
              <Card
                key={n._id}
                className={cn(
                  'flex items-start gap-3.5 p-4 transition-colors',
                  !n.isRead && 'border-[var(--color-brand-500)]/30 bg-[var(--color-brand-50)]/40 dark:bg-[var(--color-brand-950)]/30'
                )}
              >
                <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full', meta.bg)}>
                  <Icon className={cn('h-4 w-4', meta.color)} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)]">
                      {!n.isRead && <Circle className="h-1.5 w-1.5 shrink-0 fill-[var(--color-brand-600)] text-[var(--color-brand-600)]" />}
                      {n.title}
                    </p>
                    <span className="shrink-0 text-xs text-[var(--text-tertiary)]">{formatRelativeTime(n.createdAt)}</span>
                  </div>
                  <p className="mt-0.5 text-sm text-[var(--text-secondary)]">{n.message}</p>
                  <div className="mt-2 flex items-center gap-3">
                    <Badge variant="outline" size="sm">
                      {n.category}
                    </Badge>
                    {!n.isRead && (
                      <button onClick={() => markRead(n._id)} className="text-xs font-medium text-[var(--text-link)] hover:underline">
                        Mark as read
                      </button>
                    )}
                    <button
                      onClick={() => remove(n._id)}
                      title="Delete notification"
                      className="ml-auto text-[var(--text-tertiary)] hover:text-[var(--color-danger-600)]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
