import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Search,
  MoreVertical,
  PenTool,
  CheckCircle2,
  Clock,
  Archive,
  Copy,
  Trash2,
  Rocket,
  Eye,
  Grid3X3,
  List,
} from 'lucide-react';

interface SignatureItem {
  id: string;
  name: string;
  userName: string;
  status: 'active' | 'draft' | 'archived';
  isDeployed: boolean;
  lastModified: string;
  template: string;
}

const demoSignatures: SignatureItem[] = [
  { id: '1', name: 'Primary Signature', userName: 'Sarah Chen', status: 'active', isDeployed: true, lastModified: '2 hours ago', template: 'Professional Blue' },
  { id: '2', name: 'Sales Team Signature', userName: 'James Wilson', status: 'active', isDeployed: true, lastModified: '1 day ago', template: 'Corporate Clean' },
  { id: '3', name: 'Marketing Promo', userName: 'Emily Davis', status: 'draft', isDeployed: false, lastModified: '3 days ago', template: 'Campaign Ready' },
  { id: '4', name: 'Support Signature', userName: 'Michael Brown', status: 'active', isDeployed: true, lastModified: '5 days ago', template: 'Minimal' },
  { id: '5', name: 'Executive Signature', userName: 'Lisa Taylor', status: 'active', isDeployed: true, lastModified: '1 week ago', template: 'Executive Suite' },
  { id: '6', name: 'Old Campaign', userName: 'David Lee', status: 'archived', isDeployed: false, lastModified: '2 weeks ago', template: 'Spring Campaign' },
];

function StatusBadge({ status, isDeployed }: { status: string; isDeployed: boolean }) {
  if (isDeployed) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-success-50)] px-2 py-0.5 text-xs font-medium text-[var(--color-success-700)]">
        <CheckCircle2 className="h-3 w-3" />
        Deployed
      </span>
    );
  }
  const styles: Record<string, string> = {
    active: 'bg-[var(--color-brand-50)] text-[var(--color-brand-700)]',
    draft: 'bg-[var(--color-warning-50)] text-[var(--color-warning-600)]',
    archived: 'bg-[var(--bg-tertiary)] text-[var(--text-tertiary)]',
  };
  const icons: Record<string, React.ElementType> = {
    active: CheckCircle2,
    draft: Clock,
    archived: Archive,
  };
  const Icon = icons[status] || Clock;

  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${styles[status] || ''}`}>
      <Icon className="h-3 w-3" />
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export default function SignaturesPage() {
  const [search, setSearch] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [filter, setFilter] = useState('all');
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const filtered = demoSignatures.filter((sig) => {
    if (filter !== 'all' && sig.status !== filter) return false;
    if (search && !sig.name.toLowerCase().includes(search.toLowerCase()) && !sig.userName.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">Signatures</h1>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">
            Create and manage email signatures for your organisation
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

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search signatures..."
              className="w-full rounded-xl border border-[var(--border-primary)] bg-[var(--surface-primary)] py-2.5 pl-9 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] shadow-xs focus:border-[var(--border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-500)]/20"
            />
          </div>

          <div className="flex rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] p-0.5">
            {['all', 'active', 'draft', 'archived'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  filter === f
                    ? 'bg-[var(--bg-tertiary)] text-[var(--text-primary)]'
                    : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] p-0.5">
          <button
            onClick={() => setView('grid')}
            className={`rounded-md p-2 transition-colors ${view === 'grid' ? 'bg-[var(--bg-tertiary)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}
          >
            <Grid3X3 className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView('list')}
            className={`rounded-md p-2 transition-colors ${view === 'list' ? 'bg-[var(--bg-tertiary)] text-[var(--text-primary)]' : 'text-[var(--text-muted)]'}`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-secondary)] bg-[var(--surface-primary)] py-20">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bg-tertiary)]">
            <PenTool className="h-6 w-6 text-[var(--text-muted)]" />
          </div>
          <h3 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">No signatures found</h3>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">
            {search ? 'Try adjusting your search or filters' : 'Create your first signature to get started'}
          </p>
          {!search && (
            <Link
              to="/app/signatures/new"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--color-brand-600)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-brand-700)]"
            >
              <Plus className="h-4 w-4" />
              Create Signature
            </Link>
          )}
        </div>
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((sig) => (
            <div
              key={sig.id}
              className="group relative rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-primary)] transition-all hover:border-[var(--color-brand-300)] hover:shadow-md"
            >
              <Link to={`/app/signatures/${sig.id}`} className="block p-5">
                <div className="mb-4 flex aspect-[16/9] items-center justify-center rounded-xl bg-gradient-to-br from-[var(--bg-secondary)] to-[var(--bg-tertiary)]">
                  <PenTool className="h-8 w-8 text-[var(--text-muted)]" />
                </div>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--color-brand-700)]">
                      {sig.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{sig.userName}</p>
                  </div>
                  <StatusBadge status={sig.status} isDeployed={sig.isDeployed} />
                </div>
                <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>{sig.template}</span>
                  <span>{sig.lastModified}</span>
                </div>
              </Link>

              <div className="absolute right-3 top-3">
                <button
                  onClick={(e) => { e.preventDefault(); setMenuOpen(menuOpen === sig.id ? null : sig.id); }}
                  className="rounded-lg p-1.5 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-[var(--bg-tertiary)]"
                >
                  <MoreVertical className="h-4 w-4 text-[var(--text-muted)]" />
                </button>
                {menuOpen === sig.id && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(null)} />
                    <div className="absolute right-0 z-20 mt-1 w-44 rounded-xl border border-[var(--border-primary)] bg-[var(--surface-primary)] p-1 shadow-lg">
                      <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]">
                        <Eye className="h-4 w-4" /> Preview
                      </button>
                      <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]">
                        <Copy className="h-4 w-4" /> Duplicate
                      </button>
                      <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]">
                        <Rocket className="h-4 w-4" /> Deploy
                      </button>
                      <div className="my-1 border-t border-[var(--border-primary)]" />
                      <button className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--color-danger-600)] hover:bg-[var(--color-danger-50)]">
                        <Trash2 className="h-4 w-4" /> Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-primary)]">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[var(--border-primary)] bg-[var(--bg-secondary)]">
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">Signature</th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">User</th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">Template</th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">Status</th>
                  <th className="px-5 py-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">Modified</th>
                  <th className="px-5 py-3 text-right text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-primary)]">
                {filtered.map((sig) => (
                  <tr key={sig.id} className="hover:bg-[var(--bg-secondary)] transition-colors">
                    <td className="px-5 py-4">
                      <Link to={`/app/signatures/${sig.id}`} className="font-medium text-[var(--text-primary)] hover:text-[var(--color-brand-600)]">
                        {sig.name}
                      </Link>
                    </td>
                    <td className="px-5 py-4 text-sm text-[var(--text-secondary)]">{sig.userName}</td>
                    <td className="px-5 py-4 text-sm text-[var(--text-secondary)]">{sig.template}</td>
                    <td className="px-5 py-4"><StatusBadge status={sig.status} isDeployed={sig.isDeployed} /></td>
                    <td className="px-5 py-4 text-sm text-[var(--text-tertiary)]">{sig.lastModified}</td>
                    <td className="px-5 py-4 text-right">
                      <button className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-secondary)]">
                        <MoreVertical className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
