import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Phone,
  Building2,
  Briefcase,
  Calendar,
  ShieldCheck,
  Ban,
  Trash2,
  PenTool,
  Clock,
  LogIn,
  Edit3,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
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
import type { ActivityItem, User } from '@/types';
import { formatDate, formatDateTime, formatRelativeTime, getInitials, getRoleLabel } from '@/lib/utils';

const MOCK_USER: User = {
  _id: 'u1',
  firstName: 'Amelia',
  lastName: 'Ford',
  email: 'amelia.ford@acme.com',
  role: 'company_admin',
  company: 'c1',
  status: 'active',
  jobTitle: 'VP Marketing',
  department: 'Marketing',
  phone: '+1 (555) 019-2837',
  signatureId: 'sig_1',
  lastLogin: '2026-08-03T14:22:00Z',
  createdAt: '2025-11-02T09:00:00Z',
  updatedAt: '2026-08-03T14:22:00Z',
};

const MOCK_ACTIVITY: ActivityItem[] = [
  { _id: 'a1', type: 'login', description: 'Signed in from Chrome on macOS', timestamp: '2026-08-03T14:22:00Z' },
  { _id: 'a2', type: 'signature_updated', description: 'Signature "Executive Classic" deployed', timestamp: '2026-08-01T09:15:00Z' },
  { _id: 'a3', type: 'profile_updated', description: 'Updated job title to VP Marketing', timestamp: '2026-07-22T16:40:00Z' },
  { _id: 'a4', type: 'login', description: 'Signed in from Safari on iOS', timestamp: '2026-07-19T08:02:00Z' },
];

const activityIcon: Record<string, React.ElementType> = {
  login: LogIn,
  signature_updated: PenTool,
  profile_updated: Edit3,
};

export default function UserDetailPage() {
  const { id } = useParams();
  const [user, setUser] = useState<User | null>(null);
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('user');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { getById } = await import('@/services/users.service');
        const data = await getById(id ?? '');
        if (active) applyUser(data);
      } catch {
        if (active) applyUser(MOCK_USER);
      } finally {
        if (active) setIsLoading(false);
      }
      try {
        const { getActivityLog } = await import('@/services/analytics.service');
        const res = await getActivityLog({ userId: id, limit: 10 });
        if (active) setActivity(res.data);
      } catch {
        if (active) setActivity(MOCK_ACTIVITY);
      }
    })();
    return () => {
      active = false;
    };
    function applyUser(data: User) {
      setUser(data);
      setFirstName(data.firstName);
      setLastName(data.lastName);
      setJobTitle(data.jobTitle ?? '');
      setDepartment(data.department ?? '');
      setPhone(data.phone ?? '');
      setRole(data.role);
    }
  }, [id]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { update } = await import('@/services/users.service');
      await update(id ?? '', { firstName, lastName, jobTitle, department, phone, role: role as User['role'] });
    } catch {
      // demo mode — no backend available
    } finally {
      setIsSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-8 w-56 animate-pulse rounded bg-[var(--bg-tertiary)]" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-72 animate-pulse rounded-2xl bg-[var(--bg-tertiary)] lg:col-span-1" />
          <div className="h-72 animate-pulse rounded-2xl bg-[var(--bg-tertiary)] lg:col-span-2" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <Link
          to="/app/users"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to users
        </Link>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-600)] text-lg font-semibold text-white">
              {getInitials(`${user.firstName} ${user.lastName}`)}
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                {user.firstName} {user.lastName}
              </h1>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[var(--text-tertiary)]">
                {user.jobTitle} · {getRoleLabel(user.role)}
                <Badge variant={user.status === 'active' ? 'success' : 'default'} size="sm" dot>
                  {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                </Badge>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" leftIcon={<Ban className="h-4 w-4" />} onClick={() => setSuspendOpen(true)}>
              {user.status === 'suspended' ? 'Reactivate' : 'Suspend'}
            </Button>
            <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />} onClick={() => setDeleteOpen(true)}>
              Delete
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column */}
        <div className="space-y-6 lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Contact details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
                <Mail className="h-4 w-4 text-[var(--text-tertiary)]" /> {user.email}
              </div>
              <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
                <Phone className="h-4 w-4 text-[var(--text-tertiary)]" /> {user.phone ?? 'Not provided'}
              </div>
              <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
                <Building2 className="h-4 w-4 text-[var(--text-tertiary)]" /> {user.department ?? 'Not set'}
              </div>
              <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
                <Briefcase className="h-4 w-4 text-[var(--text-tertiary)]" /> {user.jobTitle ?? 'Not set'}
              </div>
              <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
                <Calendar className="h-4 w-4 text-[var(--text-tertiary)]" /> Joined {formatDate(user.createdAt)}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Signature assignment</CardTitle>
              <CardDescription>Active template currently deployed to this user.</CardDescription>
            </CardHeader>
            <CardContent>
              {user.signatureId ? (
                <div className="flex items-center gap-3 rounded-[var(--radius-lg)] border border-[var(--border-primary)] p-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-[var(--color-brand-600)] dark:bg-[var(--color-brand-950)]">
                    <PenTool className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[var(--text-primary)]">Executive Classic</p>
                    <p className="text-xs text-[var(--text-tertiary)]">Deployed and active</p>
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-[var(--color-success-500)]" />
                </div>
              ) : (
                <div className="rounded-[var(--radius-lg)] border border-dashed border-[var(--border-primary)] p-4 text-center">
                  <p className="text-sm text-[var(--text-tertiary)]">No signature assigned yet.</p>
                </div>
              )}
              <Button variant="outline" size="sm" className="mt-4 w-full" leftIcon={<PenTool className="h-3.5 w-3.5" />}>
                {user.signatureId ? 'Change assignment' : 'Assign a signature'}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right column */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Profile</CardTitle>
              <CardDescription>Edit this user's personal and role information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Input label="First Name" required placeholder="Enter First Name" maxLength={60} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                <Input label="Last Name" required placeholder="Enter Last Name" maxLength={60} value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Input label="Email ID" disabled value={user.email} description="Email ID cannot be changed once verified." />
                <Input label="Contact Number" placeholder="Enter Contact Number" maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Input label="Job Title" placeholder="Enter Job Title" maxLength={80} value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
                <Input label="Department" placeholder="Enter Department" maxLength={80} value={department} onChange={(e) => setDepartment(e.target.value)} />
              </div>
              <SelectField
                label="Role"
                required
                value={role}
                onValueChange={setRole}
                options={[
                  { value: 'company_admin', label: 'Company Admin' },
                  { value: 'manager', label: 'Manager' },
                  { value: 'user', label: 'User' },
                ]}
                containerClassName="sm:max-w-xs"
              />

              <div className="flex items-center justify-between border-t border-[var(--border-primary)] pt-5">
                <div className="h-5 text-sm text-[var(--color-success-600)]">
                  {saved && (
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-4 w-4" /> Profile updated successfully.
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline">Cancel</Button>
                  <Button isLoading={isSaving} onClick={handleSave}>
                    Save changes
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent activity</CardTitle>
              <CardDescription>Sign-ins and signature-related events for this user.</CardDescription>
            </CardHeader>
            <CardContent>
              {activity.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <Clock className="mb-3 h-8 w-8 text-[var(--text-tertiary)]" />
                  <p className="text-sm font-medium text-[var(--text-primary)]">No records found.</p>
                  <p className="text-xs text-[var(--text-tertiary)]">Activity will appear here once this user signs in.</p>
                </div>
              ) : (
                <ol className="relative space-y-5 border-l border-[var(--border-primary)] pl-5">
                  {activity.map((item) => {
                    const Icon = activityIcon[item.type] ?? Clock;
                    return (
                      <li key={item._id} className="relative">
                        <span className="absolute -left-[27px] flex h-5 w-5 items-center justify-center rounded-full bg-[var(--surface-primary)] ring-2 ring-[var(--border-primary)]">
                          <Icon className="h-3 w-3 text-[var(--text-tertiary)]" />
                        </span>
                        <p className="text-sm text-[var(--text-primary)]">{item.description}</p>
                        <p className="text-xs text-[var(--text-tertiary)]" title={formatDateTime(item.timestamp)}>
                          {formatRelativeTime(item.timestamp)}
                        </p>
                      </li>
                    );
                  })}
                </ol>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={suspendOpen} onOpenChange={setSuspendOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{user.status === 'suspended' ? 'Reactivate user' : 'Suspend user'}</DialogTitle>
            <DialogDescription>
              {user.status === 'suspended'
                ? `Are you sure you want to reactivate ${user.firstName} ${user.lastName}? They will regain access immediately.`
                : `Are you sure you want to suspend ${user.firstName} ${user.lastName}? They will lose access until reactivated.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSuspendOpen(false)}>
              Cancel
            </Button>
            <Button variant={user.status === 'suspended' ? 'default' : 'danger'} leftIcon={<ShieldCheck className="h-4 w-4" />} onClick={() => setSuspendOpen(false)}>
              {user.status === 'suspended' ? 'Reactivate user' : 'Suspend user'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete user</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {user.firstName} {user.lastName}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={() => setDeleteOpen(false)}>
              Delete user
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
