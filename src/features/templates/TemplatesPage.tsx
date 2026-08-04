import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  X,
  LayoutGrid,
  List as ListIcon,
  Plus,
  LayoutTemplate,
  Star,
  Copy,
  MoreVertical,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { SelectField } from '@/components/ui/Select';
import type { Template } from '@/types';
import { cn, formatDate } from '@/lib/utils';

const MOCK_TEMPLATES: Template[] = [
  {
    _id: 'tpl_1',
    name: 'Executive Classic',
    description: 'A refined horizontal layout with a divider and social row, suited to leadership.',
    category: 'Professional',
    html: '',
    fields: ['fullName', 'jobTitle', 'email', 'phone'],
    styling: { layout: 'horizontal', primaryColor: '#2563eb' },
    isDefault: true,
    isPublic: true,
    usageCount: 482,
    tags: ['Popular', 'Corporate'],
    status: 'active',
    createdAt: '2026-01-14T09:00:00Z',
    updatedAt: '2026-06-02T09:00:00Z',
  },
  {
    _id: 'tpl_2',
    name: 'Minimal Mono',
    description: 'Text-only layout for compliance-heavy industries with no imagery.',
    category: 'Minimal',
    html: '',
    fields: ['fullName', 'jobTitle', 'email'],
    styling: { layout: 'compact', primaryColor: '#111827' },
    isDefault: false,
    isPublic: true,
    usageCount: 129,
    tags: ['Compliance'],
    status: 'active',
    createdAt: '2026-02-02T09:00:00Z',
    updatedAt: '2026-05-11T09:00:00Z',
  },
  {
    _id: 'tpl_3',
    name: 'Vertical Portrait',
    description: 'Photo-forward vertical stack, ideal for client-facing teams.',
    category: 'Creative',
    html: '',
    fields: ['fullName', 'jobTitle', 'email', 'phone', 'profilePhoto'],
    styling: { layout: 'vertical', primaryColor: '#7c3aed' },
    isDefault: false,
    isPublic: true,
    usageCount: 214,
    tags: ['Creative'],
    status: 'active',
    createdAt: '2026-01-28T09:00:00Z',
    updatedAt: '2026-06-14T09:00:00Z',
  },
  {
    _id: 'tpl_4',
    name: 'Sales Banner',
    description: 'Includes a promotional banner slot for campaigns and events.',
    category: 'Marketing',
    html: '',
    fields: ['fullName', 'jobTitle', 'email', 'phone', 'bannerImage'],
    styling: { layout: 'horizontal', primaryColor: '#f59e0b' },
    isDefault: false,
    isPublic: true,
    usageCount: 356,
    tags: ['Campaign'],
    status: 'active',
    createdAt: '2026-03-05T09:00:00Z',
    updatedAt: '2026-06-20T09:00:00Z',
  },
  {
    _id: 'tpl_5',
    name: 'Legal Disclaimer',
    description: 'Formal layout with a footer disclaimer block for regulated teams.',
    category: 'Professional',
    html: '',
    fields: ['fullName', 'jobTitle', 'email', 'phone', 'disclaimer'],
    styling: { layout: 'horizontal', primaryColor: '#1e40af' },
    isDefault: false,
    isPublic: true,
    usageCount: 91,
    tags: ['Compliance'],
    status: 'active',
    createdAt: '2026-01-09T09:00:00Z',
    updatedAt: '2026-04-30T09:00:00Z',
  },
  {
    _id: 'tpl_6',
    name: 'Support Desk',
    description: 'Includes helpdesk links and live-chat call-to-action.',
    category: 'Support',
    html: '',
    fields: ['fullName', 'jobTitle', 'email'],
    styling: { layout: 'compact', primaryColor: '#16a34a' },
    isDefault: false,
    isPublic: true,
    usageCount: 67,
    tags: ['Support'],
    status: 'archived',
    createdAt: '2025-11-19T09:00:00Z',
    updatedAt: '2026-02-18T09:00:00Z',
  },
];

const CATEGORY_ALL = 'all';

function TemplateThumbnail({ template }: { template: Template }) {
  const color = template.styling.primaryColor ?? '#2563eb';
  return (
    <div
      className="relative flex aspect-[16/10] w-full flex-col justify-end overflow-hidden rounded-t-[var(--radius-xl)] p-4"
      style={{
        background: `linear-gradient(135deg, ${color}22, ${color}08)`,
      }}
    >
      <div className="absolute inset-4 rounded-lg border border-dashed" style={{ borderColor: `${color}55` }} />
      <div className="relative flex items-center gap-3">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
          style={{ backgroundColor: color }}
        >
          {template.name.slice(0, 1)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="h-2 w-24 rounded-full" style={{ backgroundColor: `${color}66` }} />
          <div className="mt-1.5 h-1.5 w-32 rounded-full bg-[var(--text-muted)]/30" />
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <Card className="overflow-hidden p-0">
      <div className="aspect-[16/10] w-full animate-pulse bg-[var(--bg-tertiary)]" />
      <div className="space-y-2.5 p-4">
        <div className="h-4 w-2/3 animate-pulse rounded bg-[var(--bg-tertiary)]" />
        <div className="h-3 w-full animate-pulse rounded bg-[var(--bg-tertiary)]" />
        <div className="h-3 w-4/5 animate-pulse rounded bg-[var(--bg-tertiary)]" />
      </div>
    </Card>
  );
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(CATEGORY_ALL);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { getAll } = await import('@/services/templates.service');
        const res = await getAll({ page: 1, limit: 100 });
        if (active) setTemplates(res.data);
      } catch {
        if (active) setTemplates(MOCK_TEMPLATES);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set(templates.map((t) => t.category));
    return Array.from(set);
  }, [templates]);

  const filtered = useMemo(() => {
    return templates.filter((t) => {
      const matchesSearch =
        !search ||
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.description?.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === CATEGORY_ALL || t.category === category;
      return matchesSearch && matchesCategory;
    });
  }, [templates, search, category]);

  return (
    <div className="mx-auto max-w-[1400px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Template gallery
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-tertiary)]">
            Curated signature layouts, ready to customise and assign to your organisation.
          </p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />}>New template</Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search templates"
              className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] pl-9 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="w-full sm:w-48">
            <SelectField
              value={category}
              onValueChange={setCategory}
              placeholder="All categories"
              options={[
                { value: CATEGORY_ALL, label: 'All categories' },
                ...categories.map((c) => ({ value: c, label: c })),
              ]}
            />
          </div>
        </div>

        <div className="flex items-center gap-1 self-start rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-1">
          <button
            type="button"
            title="Grid view"
            onClick={() => setView('grid')}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-tertiary)] transition-colors',
              view === 'grid' && 'bg-[var(--bg-tertiary)] text-[var(--text-primary)]'
            )}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="List view"
            onClick={() => setView('list')}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--text-tertiary)] transition-colors',
              view === 'list' && 'bg-[var(--bg-tertiary)] text-[var(--text-primary)]'
            )}
          >
            <ListIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-primary)] bg-[var(--surface-secondary)] px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-tertiary)]">
            <LayoutTemplate className="h-6 w-6 text-[var(--text-tertiary)]" />
          </div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">No records found.</h3>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-tertiary)]">
            No templates match your search. Try adjusting the filters or create a new template.
          </p>
          <Button className="mt-5" leftIcon={<Plus className="h-4 w-4" />}>
            New template
          </Button>
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((template) => (
            <Card key={template._id} className="group overflow-hidden p-0 transition-shadow hover:shadow-md">
              <Link to={`/app/templates/${template._id}`} className="block">
                <TemplateThumbnail template={template} />
              </Link>
              <div className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <Link to={`/app/templates/${template._id}`} className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-[var(--text-primary)] hover:underline">
                      {template.name}
                    </h3>
                  </Link>
                  {template.isDefault && (
                    <Star className="h-4 w-4 shrink-0 fill-[var(--color-warning-500)] text-[var(--color-warning-500)]" />
                  )}
                </div>
                <p className="line-clamp-2 text-xs text-[var(--text-tertiary)]">{template.description}</p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline" size="sm">
                    {template.category}
                  </Badge>
                  {template.tags?.slice(0, 1).map((tag) => (
                    <Badge key={tag} variant="brand" size="sm">
                      {tag}
                    </Badge>
                  ))}
                  {template.status === 'archived' && (
                    <Badge variant="default" size="sm">
                      Archived
                    </Badge>
                  )}
                </div>
                <div className="flex items-center justify-between border-t border-[var(--border-primary)] pt-2.5 text-xs text-[var(--text-tertiary)]">
                  <span>{template.usageCount} in use</span>
                  <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                    <button title="Duplicate" className="rounded-[var(--radius-sm)] p-1.5 hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]">
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button title="More actions" className="rounded-[var(--radius-sm)] p-1.5 hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]">
                      <MoreVertical className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[var(--border-primary)] bg-[var(--surface-secondary)] text-xs uppercase tracking-wide text-[var(--text-tertiary)]">
                <tr>
                  <th className="px-4 py-3 font-medium">SR. No.</th>
                  <th className="px-4 py-3 font-medium">Template</th>
                  <th className="px-4 py-3 font-medium">Category</th>
                  <th className="px-4 py-3 font-medium">Usage</th>
                  <th className="px-4 py-3 font-medium">Updated</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-primary)]">
                {filtered.map((template, idx) => (
                  <tr key={template._id} className="hover:bg-[var(--surface-secondary)]">
                    <td className="px-4 py-3 text-[var(--text-tertiary)]">{idx + 1}</td>
                    <td className="max-w-xs px-4 py-3">
                      <Link to={`/app/templates/${template._id}`} className="font-medium text-[var(--text-primary)] hover:underline">
                        {template.name}
                      </Link>
                      <p className="truncate text-xs text-[var(--text-tertiary)]">{template.description}</p>
                    </td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{template.category}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{template.usageCount}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{formatDate(template.updatedAt)}</td>
                    <td className="px-4 py-3">
                      <Badge variant={template.status === 'active' ? 'success' : 'default'} size="sm" dot>
                        {template.status === 'active' ? 'Active' : 'Archived'}
                      </Badge>
                    </td>
                    <td className="relative px-4 py-3 text-right">
                      <button
                        title="More actions"
                        onClick={() => setOpenMenuId(openMenuId === template._id ? null : template._id)}
                        className="rounded-[var(--radius-sm)] p-1.5 text-[var(--text-tertiary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </button>
                      {openMenuId === template._id && (
                        <>
                          <div className="fixed inset-0 z-[var(--z-dropdown)]" onClick={() => setOpenMenuId(null)} />
                          <div className="absolute right-4 top-full z-[var(--z-dropdown)] mt-1 w-44 rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-elevated)] p-1 text-left shadow-lg">
                            <Link
                              to={`/app/templates/${template._id}`}
                              className="flex items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> View details
                            </Link>
                            <button className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]">
                              <Copy className="h-3.5 w-3.5" /> Duplicate
                            </button>
                            <button className="flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-sm text-[var(--color-danger-600)] hover:bg-[var(--color-danger-50)]">
                              <Trash2 className="h-3.5 w-3.5" /> Delete
                            </button>
                          </div>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
