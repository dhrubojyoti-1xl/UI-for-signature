import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  X,
  UserPlus,
  Users as UsersIcon,
  MoreVertical,
  ShieldCheck,
  Ban,
  Trash2,
  Mail,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { SelectField } from '@/components/ui/Select';
import { Checkbox } from '@/components/ui/Checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/Dialog';
import type { User, UserRole } from '@/types';
import { formatDate, getInitials, getRoleLabel } from '@/lib/utils';

const MOCK_USERS: User[] = [
  { _id: 'u1', firstName: 'Amelia', lastName: 'Ford', email: 'amelia.ford@acme.com', role: 'company_admin', company: 'c1', status: 'active', jobTitle: 'VP Marketing', department: 'Marketing', lastLogin: '2026-08-03T14:22:00Z', createdAt: '2025-11-02T09:00:00Z', updatedAt: '2026-08-03T14:22:00Z' },
  { _id: 'u2', firstName: 'Noah', lastName: 'Patel', email: 'noah.patel@acme.com', role: 'manager', company: 'c1', status: 'active', jobTitle: 'Sales Manager', department: 'Sales', lastLogin: '2026-08-02T11:10:00Z', createdAt: '2025-12-14T09:00:00Z', updatedAt: '2026-08-02T11:10:00Z' },
  { _id: 'u3', firstName: 'Isla', lastName: 'Chen', email: 'isla.chen@acme.com', role: 'user', company: 'c1', status: 'invited', jobTitle: 'Account Executive', department: 'Sales', createdAt: '2026-07-28T09:00:00Z', updatedAt: '2026-07-28T09:00:00Z' },
  { _id: 'u4', firstName: 'Ethan', lastName: 'Wright', email: 'ethan.wright@acme.com', role: 'user', company: 'c1', status: 'active', jobTitle: 'Customer Success', department: 'Support', lastLogin: '2026-08-04T08:41:00Z', createdAt: '2026-01-19T09:00:00Z', updatedAt: '2026-08-04T08:41:00Z' },
  { _id: 'u5', firstName: 'Maya', lastName: 'Rossi', email: 'maya.rossi@acme.com', role: 'user', company: 'c1', status: 'suspended', jobTitle: 'Designer', department: 'Product', lastLogin: '2026-06-11T09:00:00Z', createdAt: '2025-09-05T09:00:00Z', updatedAt: '2026-06-12T09:00:00Z' },
  { _id: 'u6', firstName: 'Lucas', lastName: 'Bennett', email: 'lucas.bennett@acme.com', role: 'manager', company: 'c1', status: 'active', jobTitle: 'Engineering Manager', department: 'Engineering', lastLogin: '2026-08-03T19:02:00Z', createdAt: '2025-08-21T09:00:00Z', updatedAt: '2026-08-03T19:02:00Z' },
  { _id: 'u7', firstName: 'Zara', lastName: 'Kim', email: 'zara.kim@acme.com', role: 'user', company: 'c1', status: 'inactive', jobTitle: 'HR Partner', department: 'People', createdAt: '2025-10-10T09:00:00Z', updatedAt: '2026-03-01T09:00:00Z' },
];

const ROLE_OPTIONS: { value: UserRole | 'all'; label: string }[] = [
  { value: 'all', label: 'All roles' },
  { value: 'company_admin', label: 'Company Admin' },
  { value: 'manager', label: 'Manager' },
  { value: 'user', label: 'User' },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'active', label: 'Active' },
  { value: 'invited', label: 'Invited' },
  { value: 'inactive', label: 'Inactive' },
  { value: 'suspended', label: 'Suspended' },
];

const PAGE_SIZES = [10, 20, 50, 100];

function statusVariant(status: User['status']) {
  switch (status) {
    case 'active':
      return 'success' as const;
    case 'invited':
      return 'info' as const;
    case 'suspended':
      return 'danger' as const;
    default:
      return 'default' as const;
  }
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [status, setStatus] = useState('all');
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmails, setInviteEmails] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { getAll } = await import('@/services/users.service');
        const res = await getAll({ page: 1, limit: 100 });
        if (active) setUsers(res.data);
      } catch {
        if (active) setUsers(MOCK_USERS);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      const matchesRole = role === 'all' || u.role === role;
      const matchesStatus = status === 'all' || u.status === status;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, search, role, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize);

  const allOnPageSelected = paged.length > 0 && paged.every((u) => selected.includes(u._id));

  const toggleAll = () => {
    if (allOnPageSelected) {
      setSelected((prev) => prev.filter((id) => !paged.some((u) => u._id === id)));
    } else {
      setSelected((prev) => Array.from(new Set([...prev, ...paged.map((u) => u._id)])));
    }
  };

  const toggleOne = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleInvite = async () => {
    const emails = inviteEmails
      .split(/[,\n]/)
      .map((e) => e.trim())
      .filter(Boolean);
    try {
      const { invite } = await import('@/services/users.service');
      await invite(emails);
    } catch {
      // demo mode — no backend available
    } finally {
      setInviteOpen(false);
      setInviteEmails('');
    }
  };

  const handleBulk = async (action: 'activate' | 'suspend' | 'delete') => {
    try {
      const { bulkAction } = await import('@/services/users.service');
      await bulkAction(action, selected);
    } catch {
      // demo mode — no backend available
    } finally {
      setSelected([]);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const { deleteUser } = await import('@/services/users.service');
      await deleteUser(deleteTarget._id);
      setUsers((prev) => prev.filter((u) => u._id !== deleteTarget._id));
    } catch {
      setUsers((prev) => prev.filter((u) => u._id !== deleteTarget._id));
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            User directory
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-tertiary)]">
            Manage teammates, roles, and signature assignment across your organisation.
          </p>
        </div>
        <Button leftIcon={<UserPlus className="h-4 w-4" />} onClick={() => setInviteOpen(true)}>
          Invite user
        </Button>
      </div>

      <Card className="p-0">
        <div className="flex flex-col gap-3 border-b border-[var(--border-primary)] p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name or Email ID"
              className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] pl-9 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3 sm:flex sm:w-auto">
            <div className="w-full sm:w-44">
              <SelectField value={role} onValueChange={(v) => { setRole(v); setPage(1); }} options={ROLE_OPTIONS} />
            </div>
            <div className="w-full sm:w-44">
              <SelectField value={status} onValueChange={(v) => { setStatus(v); setPage(1); }} options={STATUS_OPTIONS} />
            </div>
          </div>
        </div>

        {selected.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 border-b border-[var(--border-primary)] bg-[var(--color-brand-50)] px-4 py-3 dark:bg-[var(--color-brand-950)]">
            <span className="text-sm font-medium text-[var(--text-primary)]">{selected.length} selected</span>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <Button size="sm" variant="outline" leftIcon={<ShieldCheck className="h-3.5 w-3.5" />} onClick={() => handleBulk('activate')}>
                Activate
              </Button>
              <Button size="sm" variant="outline" leftIcon={<Ban className="h-3.5 w-3.5" />} onClick={() => handleBulk('suspend')}>
                Suspend
              </Button>
              <Button size="sm" variant="danger" leftIcon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => handleBulk('delete')}>
                Delete
              </Button>
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b border-[var(--border-primary)] bg-[var(--surface-secondary)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
              <tr>
                <th className="w-10 px-4 py-3">
                  <Checkbox checked={allOnPageSelected} onCheckedChange={toggleAll} />
                </th>
                <th className="px-2 py-3 font-medium">SR. No.</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Email ID</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Department</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Last Login</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-primary)]">
              {isLoading ? (
                Array.from({ length: 6 }).map((_, i) => (
                  <tr key={i}>
                    <td className="px-4 py-3" colSpan={9}>
                      <div className="h-8 w-full animate-pulse rounded bg-[var(--bg-tertiary)]" />
                    </td>
                  </tr>
                ))
              ) : paged.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-16 text-center">
                    <div className="mx-auto flex max-w-sm flex-col items-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-tertiary)]">
                        <UsersIcon className="h-5 w-5 text-[var(--text-tertiary)]" />
                      </div>
                      <p className="font-semibold text-[var(--text-primary)]">No records found.</p>
                      <p className="mt-1 text-sm text-[var(--text-tertiary)]">
                        No users match your search or filters. Try inviting a new teammate.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paged.map((user, idx) => (
                  <tr key={user._id} className="hover:bg-[var(--surface-secondary)]">
                    <td className="px-4 py-3">
                      <Checkbox checked={selected.includes(user._id)} onCheckedChange={() => toggleOne(user._id)} />
                    </td>
                    <td className="px-2 py-3 text-[var(--text-tertiary)]">{(page - 1) * pageSize + idx + 1}</td>
                    <td className="px-4 py-3">
                      <Link to={`/app/users/${user._id}`} className="flex items-center gap-2.5">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-600)] text-xs font-semibold text-white">
                          {getInitials(`${user.firstName} ${user.lastName}`)}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--text-primary)] hover:underline">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="truncate text-xs text-[var(--text-tertiary)]">{user.jobTitle}</p>
                        </div>
                      </Link>
                    </td>
                    <td className="max-w-[220px] truncate px-4 py-3 text-[var(--text-secondary)]">{user.email}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{getRoleLabel(user.role)}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{user.department ?? '—'}</td>
                    <td className="px-4 py-3">
                      <Badge variant={statusVariant(user.status)} size="sm" dot>
                        {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">
                      {user.lastLogin ? formatDate(user.lastLogin) : 'Never'}
                    </td>
                    <td className="relative px-4 py-3 text-right">
                      <button
                        title="More actions"
                        onClick={() => setOpenMenuId(openMenuId === user._id ? null : user._id)}
                        className="rounded-[var(--radius-sm)] p-1.5 text-[var(--text-tertiary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      {openMenuId === user._id && (
                        <>
                          <div className="fixed inset-0 z-[var(--z-dropdown)]" onClick={() => setOpenMenuId(null)} />
                          <div className="absolute right-4 top-full z-[var(--z-dropdown)] mt-1 w-44 rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-elevated)] p-1 text-left shadow-lg">
                            <Link
                              to={`/app/users/${user._id}`}
                              className="flex items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
                            >
                              <UsersIcon className="h-3.5 w-3.5" /> View profile
                            </Link>
                            <button className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]">
                              <Mail className="h-3.5 w-3.5" /> Resend invite
                            </button>
                            <button
                              onClick={() => {
                                setOpenMenuId(null);
                                setDeleteTarget(user);
                              }}
                              className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--color-danger-600)] hover:bg-[var(--color-danger-50)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Delete
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--border-primary)] px-4 py-3 sm:flex-row">
          <p className="text-xs text-[var(--text-tertiary)]">
            Showing {filtered.length === 0 ? 0 : (page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of{' '}
            {filtered.length} users
          </p>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
              Rows per page
              <div className="relative">
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setPage(1);
                  }}
                  className="appearance-none rounded-[var(--radius-sm)] border border-[var(--border-primary)] bg-[var(--surface-primary)] py-1 pl-2 pr-6 text-xs text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]"
                >
                  {PAGE_SIZES.map((size) => (
                    <option key={size} value={size}>
                      {size}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 text-[var(--text-tertiary)]" />
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                Previous
              </Button>
              <span className="px-2 text-xs text-[var(--text-tertiary)]">
                Page {page} of {totalPages}
              </span>
              <Button
                size="sm"
                variant="outline"
                disabled={page === totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </Card>

      <Dialog
        open={inviteOpen}
        onOpenChange={(open) => {
          setInviteOpen(open);
          if (!open) setInviteEmails('');
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invite users</DialogTitle>
            <DialogDescription>
              Enter one or more Email IDs, separated by commas or new lines. Each recipient receives an invitation
              to join your organisation.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-[var(--text-primary)]">Email ID*</label>
            <textarea
              value={inviteEmails}
              onChange={(e) => setInviteEmails(e.target.value)}
              placeholder="Enter Email ID"
              rows={4}
              className="w-full rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button leftIcon={<Mail className="h-4 w-4" />} disabled={!inviteEmails.trim()} onClick={handleInvite}>
              Send invites
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete user</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {deleteTarget?.firstName} {deleteTarget?.lastName}? Their signature
              assignments will be removed and this action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Delete user
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
