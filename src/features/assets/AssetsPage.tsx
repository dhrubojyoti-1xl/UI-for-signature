import { useEffect, useMemo, useRef, useState } from 'react';
import {
  UploadCloud,
  Search,
  X,
  Image as ImageIcon,
  FileImage,
  Trash2,
  Download,
  Copy,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/Dialog';
import type { Asset } from '@/types';
import { cn, formatDate, formatFileSize } from '@/lib/utils';

const MOCK_ASSETS: Asset[] = [
  { _id: 'as1', filename: 'acme-logo.svg', originalName: 'Acme Logo.svg', url: '', mimeType: 'image/svg+xml', size: 24576, width: 512, height: 512, companyId: 'c1', uploadedBy: 'Amelia Ford', usedIn: ['tpl_1', 'tpl_4'], createdAt: '2026-06-01T09:00:00Z' },
  { _id: 'as2', filename: 'headshot-jordan.jpg', originalName: 'Headshot - Jordan.jpg', url: '', mimeType: 'image/jpeg', size: 184320, width: 800, height: 800, companyId: 'c1', uploadedBy: 'Jordan Diaz', usedIn: [], createdAt: '2026-05-14T09:00:00Z' },
  { _id: 'as3', filename: 'summer-banner.png', originalName: 'Summer Sale Banner.png', url: '', mimeType: 'image/png', size: 512000, width: 1200, height: 300, companyId: 'c1', uploadedBy: 'Amelia Ford', usedIn: ['tpl_4'], createdAt: '2026-06-20T09:00:00Z' },
  { _id: 'as4', filename: 'icon-linkedin.png', originalName: 'LinkedIn Icon.png', url: '', mimeType: 'image/png', size: 8192, width: 64, height: 64, companyId: 'c1', uploadedBy: 'Noah Patel', usedIn: ['tpl_1', 'tpl_2', 'tpl_3'], createdAt: '2026-04-11T09:00:00Z' },
  { _id: 'as5', filename: 'favicon.ico', originalName: 'Favicon.ico', url: '', mimeType: 'image/x-icon', size: 4096, width: 32, height: 32, companyId: 'c1', uploadedBy: 'Amelia Ford', usedIn: [], createdAt: '2026-03-02T09:00:00Z' },
  { _id: 'as6', filename: 'award-badge.png', originalName: 'G2 Leader Badge.png', url: '', mimeType: 'image/png', size: 62000, width: 200, height: 200, companyId: 'c1', uploadedBy: 'Lucas Bennett', usedIn: [], createdAt: '2026-07-08T09:00:00Z' },
];

function assetColor(mimeType: string) {
  if (mimeType.includes('svg')) return '#f59e0b';
  if (mimeType.includes('png')) return '#2563eb';
  if (mimeType.includes('jpeg') || mimeType.includes('jpg')) return '#16a34a';
  return '#7c3aed';
}

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [selected, setSelected] = useState<Asset | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Asset | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { getAll } = await import('@/services/assets.service');
        const res = await getAll({ page: 1, limit: 100 });
        if (active) setAssets(res.data);
      } catch {
        if (active) setAssets(MOCK_ASSETS);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(
    () => assets.filter((a) => !search || a.originalName.toLowerCase().includes(search.toLowerCase())),
    [assets, search]
  );

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const { upload } = await import('@/services/assets.service');
      for (const file of Array.from(files)) {
        await upload(file);
      }
    } catch {
      const newAssets: Asset[] = Array.from(files).map((file, i) => ({
        _id: `local-${Date.now()}-${i}`,
        filename: file.name,
        originalName: file.name,
        url: URL.createObjectURL(file),
        mimeType: file.type || 'image/png',
        size: file.size,
        companyId: 'c1',
        uploadedBy: 'You',
        usedIn: [],
        createdAt: new Date().toISOString(),
      }));
      setAssets((prev) => [...newAssets, ...prev]);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const { deleteAsset } = await import('@/services/assets.service');
      await deleteAsset(deleteTarget._id);
    } catch {
      // demo mode — no backend available
    } finally {
      setAssets((prev) => prev.filter((a) => a._id !== deleteTarget._id));
      setDeleteTarget(null);
      setSelected(null);
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">Asset library</h1>
          <p className="mt-1.5 text-sm text-[var(--text-tertiary)]">
            Logos, headshots, and banners available to use across your signature templates.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assets"
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] pl-9 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]"
          />
          {search && (
            <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          'flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors',
          isDragging
            ? 'border-[var(--color-brand-500)] bg-[var(--color-brand-50)] dark:bg-[var(--color-brand-950)]'
            : 'border-[var(--border-primary)] bg-[var(--surface-secondary)]'
        )}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--bg-tertiary)]">
          <UploadCloud className="h-5 w-5 text-[var(--text-tertiary)]" />
        </div>
        <div>
          <p className="text-sm font-medium text-[var(--text-primary)]">
            Drag and drop files here, or{' '}
            <button type="button" onClick={() => fileInputRef.current?.click()} className="text-[var(--text-link)] hover:underline">
              browse
            </button>
          </p>
          <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">PNG, JPG, SVG up to 5 MB each.</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />
        {isUploading && (
          <div className="flex items-center gap-2 text-xs text-[var(--text-tertiary)]">
            <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[var(--border-primary)] border-t-[var(--color-brand-600)]" />
            Uploading…
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="aspect-square animate-pulse rounded-2xl bg-[var(--bg-tertiary)]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-primary)] bg-[var(--surface-secondary)] px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-tertiary)]">
            <ImageIcon className="h-6 w-6 text-[var(--text-tertiary)]" />
          </div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">No records found.</h3>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-tertiary)]">
            No assets match your search. Upload a logo, headshot, or banner to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((asset) => (
            <button
              key={asset._id}
              onClick={() => setSelected(asset)}
              className="group overflow-hidden rounded-2xl border border-[var(--border-primary)] bg-[var(--surface-primary)] text-left shadow-xs transition-shadow hover:shadow-md"
            >
              <div className="relative flex aspect-square items-center justify-center bg-[var(--surface-secondary)]">
                {asset.url ? (
                  <img src={asset.url} alt={asset.originalName} className="h-full w-full object-contain p-4" />
                ) : (
                  <FileImage className="h-8 w-8" style={{ color: assetColor(asset.mimeType) }} />
                )}
                {asset.usedIn.length > 0 && (
                  <span className="absolute right-2 top-2 rounded-full bg-[var(--surface-primary)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-tertiary)] shadow-xs">
                    {asset.usedIn.length} in use
                  </span>
                )}
              </div>
              <div className="p-2.5">
                <p className="truncate text-xs font-medium text-[var(--text-primary)]">{asset.originalName}</p>
                <p className="text-[11px] text-[var(--text-tertiary)]">{formatFileSize(asset.size)}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      <Dialog open={!!selected} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent className="max-w-md">
          {selected && (
            <>
              <DialogHeader>
                <DialogTitle className="truncate pr-4">{selected.originalName}</DialogTitle>
                <DialogDescription>Asset details and usage.</DialogDescription>
              </DialogHeader>
              <div className="flex aspect-video items-center justify-center overflow-hidden rounded-xl border border-[var(--border-primary)] bg-[var(--surface-secondary)]">
                {selected.url ? (
                  <img src={selected.url} alt={selected.originalName} className="max-h-full max-w-full object-contain p-4" />
                ) : (
                  <FileImage className="h-10 w-10" style={{ color: assetColor(selected.mimeType) }} />
                )}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-y-2.5 text-sm">
                <span className="text-[var(--text-tertiary)]">File type</span>
                <span className="text-right font-medium text-[var(--text-primary)]">{selected.mimeType}</span>
                <span className="text-[var(--text-tertiary)]">File size</span>
                <span className="text-right font-medium text-[var(--text-primary)]">{formatFileSize(selected.size)}</span>
                {selected.width && selected.height && (
                  <>
                    <span className="text-[var(--text-tertiary)]">Dimensions</span>
                    <span className="text-right font-medium text-[var(--text-primary)]">
                      {selected.width} × {selected.height}px
                    </span>
                  </>
                )}
                <span className="text-[var(--text-tertiary)]">Uploaded by</span>
                <span className="text-right font-medium text-[var(--text-primary)]">{selected.uploadedBy}</span>
                <span className="text-[var(--text-tertiary)]">Uploaded on</span>
                <span className="text-right font-medium text-[var(--text-primary)]">{formatDate(selected.createdAt)}</span>
                <span className="text-[var(--text-tertiary)]">Used in</span>
                <span className="text-right font-medium text-[var(--text-primary)]">
                  {selected.usedIn.length > 0 ? `${selected.usedIn.length} template(s)` : 'Not used yet'}
                </span>
              </div>
              {selected.usedIn.length > 0 && (
                <div className="mt-3 flex items-start gap-2 rounded-[var(--radius-md)] border border-[var(--color-warning-500)]/20 bg-[var(--color-warning-50)] p-3 text-xs text-[var(--color-warning-600)] dark:bg-[var(--color-warning-500)]/10">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  This asset is used in active templates. Deleting it may break existing signatures.
                </div>
              )}
              <DialogFooter>
                <Button variant="outline" leftIcon={<Copy className="h-3.5 w-3.5" />}>
                  Copy link
                </Button>
                <Button variant="outline" leftIcon={<Download className="h-3.5 w-3.5" />}>
                  Download
                </Button>
                <Button variant="danger" leftIcon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => setDeleteTarget(selected)}>
                  Delete
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete asset</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deleteTarget?.originalName}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Delete asset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
