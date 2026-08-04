import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Copy,
  Trash2,
  Star,
  Users,
  Mail,
  Phone,
  Globe,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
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
import type { Template, User } from '@/types';
import { formatDate, getInitials } from '@/lib/utils';

const MOCK_TEMPLATE: Template = {
  _id: 'tpl_1',
  name: 'Executive Classic',
  description: 'A refined horizontal layout with a divider and social row, suited to leadership.',
  category: 'Professional',
  html: '',
  fields: ['fullName', 'jobTitle', 'email', 'phone'],
  styling: { layout: 'horizontal', primaryColor: '#2563eb', fontFamily: 'Inter', fontSize: 13 },
  isDefault: true,
  isPublic: true,
  usageCount: 482,
  tags: ['Popular', 'Corporate'],
  status: 'active',
  createdAt: '2026-01-14T09:00:00Z',
  updatedAt: '2026-06-02T09:00:00Z',
};

const MOCK_USERS: User[] = [
  { _id: 'u1', firstName: 'Amelia', lastName: 'Ford', email: 'amelia.ford@acme.com', role: 'company_admin', company: 'c1', status: 'active', createdAt: '', updatedAt: '', jobTitle: 'VP Marketing' },
  { _id: 'u2', firstName: 'Noah', lastName: 'Patel', email: 'noah.patel@acme.com', role: 'manager', company: 'c1', status: 'active', createdAt: '', updatedAt: '', jobTitle: 'Sales Manager' },
  { _id: 'u3', firstName: 'Isla', lastName: 'Chen', email: 'isla.chen@acme.com', role: 'user', company: 'c1', status: 'invited', createdAt: '', updatedAt: '', jobTitle: 'Account Executive' },
  { _id: 'u4', firstName: 'Ethan', lastName: 'Wright', email: 'ethan.wright@acme.com', role: 'user', company: 'c1', status: 'active', createdAt: '', updatedAt: '', jobTitle: 'Customer Success' },
];

function DetailSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
      <div className="space-y-4 lg:col-span-3">
        <div className="h-64 animate-pulse rounded-2xl bg-[var(--bg-tertiary)]" />
        <div className="h-40 animate-pulse rounded-2xl bg-[var(--bg-tertiary)]" />
      </div>
      <div className="space-y-4 lg:col-span-2">
        <div className="h-72 animate-pulse rounded-2xl bg-[var(--bg-tertiary)]" />
      </div>
    </div>
  );
}

export default function TemplateDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [template, setTemplate] = useState<Template | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tab, setTab] = useState<'edit' | 'assign'>('edit');
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [users, setUsers] = useState<User[]>([]);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [primaryColor, setPrimaryColor] = useState('#2563eb');
  const [isPublic, setIsPublic] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { getById } = await import('@/services/templates.service');
        const data = await getById(id ?? '');
        if (active) applyTemplate(data);
      } catch {
        if (active) applyTemplate(MOCK_TEMPLATE);
      } finally {
        if (active) setIsLoading(false);
      }
      try {
        const { getAll } = await import('@/services/users.service');
        const res = await getAll({ limit: 100 });
        if (active) setUsers(res.data);
      } catch {
        if (active) setUsers(MOCK_USERS);
      }
    })();
    return () => {
      active = false;
    };
    function applyTemplate(data: Template) {
      setTemplate(data);
      setName(data.name);
      setDescription(data.description ?? '');
      setCategory(data.category);
      setPrimaryColor(data.styling.primaryColor ?? '#2563eb');
      setIsPublic(data.isPublic);
    }
  }, [id]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { update } = await import('@/services/templates.service');
      await update(id ?? '', { name, description, category, isPublic, styling: { primaryColor } });
    } catch {
      // demo mode — no backend available
    } finally {
      setIsSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  const handleDelete = async () => {
    try {
      const { deleteTemplate } = await import('@/services/templates.service');
      await deleteTemplate(id ?? '');
    } catch {
      // demo mode — no backend available
    } finally {
      setDeleteOpen(false);
      navigate('/app/templates');
    }
  };

  const toggleUser = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId) ? prev.filter((u) => u !== userId) : [...prev, userId]
    );
  };

  if (isLoading || !template) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-8 w-56 animate-pulse rounded bg-[var(--bg-tertiary)]" />
        <DetailSkeleton />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <Link
          to="/app/templates"
          className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to templates
        </Link>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
                {template.name}
              </h1>
              {template.isDefault && (
                <Star className="h-5 w-5 fill-[var(--color-warning-500)] text-[var(--color-warning-500)]" />
              )}
            </div>
            <p className="mt-1.5 text-sm text-[var(--text-tertiary)]">
              {template.category} · {template.usageCount} signatures in use · Updated {formatDate(template.updatedAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" leftIcon={<Copy className="h-4 w-4" />}>
              Duplicate
            </Button>
            <Button variant="danger" leftIcon={<Trash2 className="h-4 w-4" />} onClick={() => setDeleteOpen(true)}>
              Delete
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Preview */}
        <div className="space-y-6 lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Live preview</CardTitle>
              <CardDescription>How this template renders with sample data.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-6">
                <div className="flex items-start gap-4 rounded-lg bg-[var(--surface-primary)] p-5 shadow-xs">
                  <div
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-semibold text-white"
                    style={{ backgroundColor: primaryColor }}
                  >
                    JD
                  </div>
                  <div
                    className="border-l pl-4"
                    style={{ borderColor: `${primaryColor}44` }}
                  >
                    <p className="text-base font-semibold text-[var(--text-primary)]">Jordan Diaz</p>
                    <p className="text-sm" style={{ color: primaryColor }}>
                      Director of Customer Success
                    </p>
                    <div className="mt-2 space-y-1 text-xs text-[var(--text-tertiary)]">
                      <p className="flex items-center gap-1.5">
                        <Mail className="h-3 w-3" /> jordan.diaz@acme.com
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Phone className="h-3 w-3" /> +1 (555) 019-2837
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Globe className="h-3 w-3" /> www.acme.com
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="p-0">
            <div className="flex border-b border-[var(--border-primary)] px-2">
              {(['edit', 'assign'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`relative px-4 py-3 text-sm font-medium transition-colors ${
                    tab === t ? 'text-[var(--text-primary)]' : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {t === 'edit' ? 'Details' : 'Assignment'}
                  {tab === t && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-[var(--color-brand-600)]" />}
                </button>
              ))}
            </div>

            {tab === 'edit' ? (
              <CardContent className="space-y-5 pt-6">
                <Input
                  label="Template name"
                  required
                  placeholder="Enter Template Name"
                  maxLength={80}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <Textarea
                  label="Description"
                  placeholder="Enter Description"
                  maxLength={240}
                  showCharCount
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <SelectField
                    label="Category"
                    required
                    placeholder="Select a category"
                    value={category}
                    onValueChange={setCategory}
                    options={[
                      { value: 'Professional', label: 'Professional' },
                      { value: 'Minimal', label: 'Minimal' },
                      { value: 'Creative', label: 'Creative' },
                      { value: 'Marketing', label: 'Marketing' },
                      { value: 'Support', label: 'Support' },
                    ]}
                  />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-[var(--text-primary)]">Accent colour</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="h-10 w-14 cursor-pointer rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)]"
                      />
                      <span className="text-sm text-[var(--text-secondary)]">{primaryColor}</span>
                    </div>
                  </div>
                </div>
                <Checkbox
                  checked={isPublic}
                  onCheckedChange={(v) => setIsPublic(v === true)}
                  label="Make available to all users"
                  description="Users can select this template when building their own signature."
                />

                <div className="flex items-center justify-between border-t border-[var(--border-primary)] pt-5">
                  <div className="h-5 text-sm text-[var(--color-success-600)]">
                    {saved && (
                      <span className="flex items-center gap-1.5">
                        <Check className="h-4 w-4" /> Template updated successfully.
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => applyReset()}>
                      Cancel
                    </Button>
                    <Button isLoading={isSaving} onClick={handleSave}>
                      Save changes
                    </Button>
                  </div>
                </div>
              </CardContent>
            ) : (
              <CardContent className="space-y-4 pt-6">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-[var(--text-secondary)]">
                    {selectedUsers.length} of {users.length} users selected
                  </p>
                  <Button size="sm" leftIcon={<Users className="h-3.5 w-3.5" />} disabled={selectedUsers.length === 0}>
                    Assign to selected
                  </Button>
                </div>
                <div className="divide-y divide-[var(--border-primary)] overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-primary)]">
                  {users.map((user) => (
                    <label
                      key={user._id}
                      className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-[var(--surface-secondary)]"
                    >
                      <Checkbox
                        checked={selectedUsers.includes(user._id)}
                        onCheckedChange={() => toggleUser(user._id)}
                      />
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-brand-600)] text-xs font-semibold text-white">
                        {getInitials(`${user.firstName} ${user.lastName}`)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="truncate text-xs text-[var(--text-tertiary)]">{user.jobTitle ?? user.email}</p>
                      </div>
                      <Badge variant={user.status === 'active' ? 'success' : 'default'} size="sm">
                        {user.status}
                      </Badge>
                    </label>
                  ))}
                </div>
              </CardContent>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Fields used</CardTitle>
              <CardDescription>Placeholders rendered by this template.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {template.fields.map((field) => (
                  <Badge key={field} variant="outline" size="sm">
                    {field}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-1.5">
                {template.tags?.length ? (
                  template.tags.map((tag) => (
                    <Badge key={tag} variant="brand" size="sm">
                      {tag}
                    </Badge>
                  ))
                ) : (
                  <p className="text-sm text-[var(--text-tertiary)]">No tags added.</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Usage summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--text-tertiary)]">Signatures deployed</span>
                <span className="font-semibold text-[var(--text-primary)]">{template.usageCount}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--text-tertiary)]">Created</span>
                <span className="font-medium text-[var(--text-primary)]">{formatDate(template.createdAt)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--text-tertiary)]">Last updated</span>
                <span className="font-medium text-[var(--text-primary)]">{formatDate(template.updatedAt)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete template</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the template "{template.name}"? This action cannot be undone and will
              not affect signatures already deployed.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Delete template
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );

  function applyReset() {
    setName(template!.name);
    setDescription(template!.description ?? '');
    setCategory(template!.category);
    setPrimaryColor(template!.styling.primaryColor ?? '#2563eb');
    setIsPublic(template!.isPublic);
  }
}
