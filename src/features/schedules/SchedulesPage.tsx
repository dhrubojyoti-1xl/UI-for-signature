import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Calendar,
  Users,
  Pause,
  Play,
  Trash2,
  Search,
  X,
  CalendarClock,
  MoreVertical,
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
import type { Schedule } from '@/types';
import { formatDate } from '@/lib/utils';

const MOCK_SCHEDULES: Schedule[] = [
  {
    _id: 's1',
    name: 'Q3 sales campaign banner',
    companyId: 'c1',
    templateId: 'tpl_4',
    targetType: 'department',
    targetIds: ['Sales'],
    startDate: '2026-08-10T00:00:00Z',
    endDate: '2026-09-30T00:00:00Z',
    timezone: 'Europe/London',
    status: 'scheduled',
    deployedCount: 0,
    totalCount: 42,
    createdBy: 'u1',
    createdAt: '2026-07-20T09:00:00Z',
    updatedAt: '2026-07-20T09:00:00Z',
  },
  {
    _id: 's2',
    name: 'Company-wide rebrand rollout',
    companyId: 'c1',
    templateId: 'tpl_1',
    targetType: 'all',
    targetIds: [],
    startDate: '2026-07-01T00:00:00Z',
    timezone: 'Europe/London',
    status: 'active',
    deployedCount: 128,
    totalCount: 128,
    createdBy: 'u1',
    createdAt: '2026-06-25T09:00:00Z',
    updatedAt: '2026-07-01T09:00:00Z',
  },
  {
    _id: 's3',
    name: 'Support team disclaimer update',
    companyId: 'c1',
    templateId: 'tpl_5',
    targetType: 'team',
    targetIds: ['Support Desk'],
    startDate: '2026-05-01T00:00:00Z',
    endDate: '2026-06-01T00:00:00Z',
    timezone: 'Europe/London',
    status: 'completed',
    deployedCount: 18,
    totalCount: 18,
    createdBy: 'u2',
    createdAt: '2026-04-20T09:00:00Z',
    updatedAt: '2026-06-01T09:00:00Z',
  },
  {
    _id: 's4',
    name: 'Holiday promo signature',
    companyId: 'c1',
    templateId: 'tpl_4',
    targetType: 'users',
    targetIds: ['u3', 'u4'],
    startDate: '2026-06-15T00:00:00Z',
    endDate: '2026-07-01T00:00:00Z',
    timezone: 'Europe/London',
    status: 'paused',
    deployedCount: 1,
    totalCount: 2,
    createdBy: 'u1',
    createdAt: '2026-06-10T09:00:00Z',
    updatedAt: '2026-06-18T09:00:00Z',
  },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

function statusVariant(status: Schedule['status']) {
  switch (status) {
    case 'active':
      return 'success' as const;
    case 'scheduled':
      return 'info' as const;
    case 'paused':
      return 'warning' as const;
    case 'cancelled':
      return 'danger' as const;
    default:
      return 'default' as const;
  }
}

function targetLabel(schedule: Schedule) {
  switch (schedule.targetType) {
    case 'all':
      return 'All users';
    case 'department':
      return `Department: ${schedule.targetIds.join(', ')}`;
    case 'team':
      return `Team: ${schedule.targetIds.join(', ')}`;
    case 'users':
      return `${schedule.targetIds.length} selected users`;
  }
}

export default function SchedulesPage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Schedule | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [formName, setFormName] = useState('');
  const [formTargetType, setFormTargetType] = useState<Schedule['targetType']>('all');
  const [formStartDate, setFormStartDate] = useState('');
  const [formEndDate, setFormEndDate] = useState('');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { getAll } = await import('@/services/schedules.service');
        const res = await getAll({ page: 1, limit: 100 });
        if (active) setSchedules(res.data);
      } catch {
        if (active) setSchedules(MOCK_SCHEDULES);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return schedules.filter((s) => {
      const matchesSearch = !search || s.name.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = status === 'all' || s.status === status;
      return matchesSearch && matchesStatus;
    });
  }, [schedules, search, status]);

  const resetForm = () => {
    setFormName('');
    setFormTargetType('all');
    setFormStartDate('');
    setFormEndDate('');
  };

  const handleCreate = async () => {
    try {
      const { create } = await import('@/services/schedules.service');
      await create({
        name: formName,
        targetType: formTargetType,
        targetIds: [],
        startDate: formStartDate,
        endDate: formEndDate || undefined,
        timezone: 'Europe/London',
      });
    } catch {
      // demo mode — no backend available
    } finally {
      setCreateOpen(false);
      resetForm();
    }
  };

  const handleToggle = async (schedule: Schedule) => {
    try {
      const { pause, resume } = await import('@/services/schedules.service');
      if (schedule.status === 'active') await pause(schedule._id);
      else await resume(schedule._id);
    } catch {
      // demo mode — no backend available
    } finally {
      setSchedules((prev) =>
        prev.map((s) =>
          s._id === schedule._id ? { ...s, status: s.status === 'active' ? 'paused' : 'active' } : s
        )
      );
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const { deleteSchedule } = await import('@/services/schedules.service');
      await deleteSchedule(deleteTarget._id);
    } catch {
      // demo mode — no backend available
    } finally {
      setSchedules((prev) => prev.filter((s) => s._id !== deleteTarget._id));
      setDeleteTarget(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Deployment schedules
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-tertiary)]">
            Plan and automate when signatures roll out to teams, departments, or the whole organisation.
          </p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
          New schedule
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search schedules"
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] pl-9 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]"
          />
          {search && (
            <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="w-full sm:w-52">
          <SelectField value={status} onValueChange={setStatus} options={STATUS_OPTIONS} />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-[var(--bg-tertiary)]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-primary)] bg-[var(--surface-secondary)] px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-tertiary)]">
            <CalendarClock className="h-6 w-6 text-[var(--text-tertiary)]" />
          </div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">No records found.</h3>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-tertiary)]">
            No schedules match your search or filters. Create a schedule to automate signature rollouts.
          </p>
          <Button className="mt-5" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
            New schedule
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((schedule) => {
            const progress = schedule.totalCount > 0 ? Math.round((schedule.deployedCount / schedule.totalCount) * 100) : 0;
            return (
              <Card key={schedule._id} className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">{schedule.name}</h3>
                      <Badge variant={statusVariant(schedule.status)} size="sm" dot>
                        {schedule.status.charAt(0).toUpperCase() + schedule.status.slice(1)}
                      </Badge>
                    </div>
                    <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[var(--text-tertiary)]">
                      <span className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" /> {targetLabel(schedule)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5" />
                        {formatDate(schedule.startDate)} {schedule.endDate ? `– ${formatDate(schedule.endDate)}` : '(no end date)'}
                      </span>
                    </div>
                    <div className="mt-3 max-w-sm">
                      <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)]">
                        <span>Deployment progress</span>
                        <span>
                          {schedule.deployedCount} / {schedule.totalCount}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-tertiary)]">
                        <div
                          className="h-full rounded-full bg-[var(--color-brand-600)] transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-center">
                    {(schedule.status === 'active' || schedule.status === 'paused') && (
                      <Button
                        size="sm"
                        variant="outline"
                        title={schedule.status === 'active' ? 'Pause schedule' : 'Resume schedule'}
                        leftIcon={schedule.status === 'active' ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        onClick={() => handleToggle(schedule)}
                      >
                        {schedule.status === 'active' ? 'Pause' : 'Resume'}
                      </Button>
                    )}
                    <div className="relative">
                      <button
                        title="More actions"
                        onClick={() => setOpenMenuId(openMenuId === schedule._id ? null : schedule._id)}
                        className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-primary)] text-[var(--text-tertiary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      {openMenuId === schedule._id && (
                        <>
                          <div className="fixed inset-0 z-[var(--z-dropdown)]" onClick={() => setOpenMenuId(null)} />
                          <div className="absolute right-0 top-full z-[var(--z-dropdown)] mt-1 w-40 rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-elevated)] p-1 text-left shadow-lg">
                            <button
                              onClick={() => {
                                setOpenMenuId(null);
                                setDeleteTarget(schedule);
                              }}
                              className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--color-danger-600)] hover:bg-[var(--color-danger-50)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New deployment schedule</DialogTitle>
            <DialogDescription>Automate when a signature or template is rolled out.</DialogDescription>
          </DialogHeader>
          <div className="space-y-5">
            <Input label="Schedule Name" required placeholder="Enter Schedule Name" maxLength={100} value={formName} onChange={(e) => setFormName(e.target.value)} />
            <SelectField
              label="Target audience"
              required
              value={formTargetType}
              onValueChange={(v) => setFormTargetType(v as Schedule['targetType'])}
              options={[
                { value: 'all', label: 'All users' },
                { value: 'department', label: 'Department' },
                { value: 'team', label: 'Team' },
                { value: 'users', label: 'Specific users' },
              ]}
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input
                label="Start Date"
                required
                type="date"
                value={formStartDate}
                onChange={(e) => setFormStartDate(e.target.value)}
                rightIcon={<Calendar className="h-4 w-4" />}
              />
              <Input
                label="End Date"
                type="date"
                value={formEndDate}
                onChange={(e) => setFormEndDate(e.target.value)}
                rightIcon={<Calendar className="h-4 w-4" />}
                description="Leave blank for no end date."
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button disabled={!formName || !formStartDate} onClick={handleCreate}>
              Create schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete schedule</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the schedule "{deleteTarget?.name}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Delete schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
