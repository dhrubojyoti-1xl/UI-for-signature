import * as React from 'react';
import {
  ArrowUp,
  ArrowDown,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/Checkbox';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { SearchInput } from '@/components/ui/SearchInput';
import { Button } from '@/components/ui/Button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { SimpleTooltip } from '@/components/ui/Tooltip';

export type SortDirection = 'asc' | 'desc';

export interface DataTableColumn<T> {
  id: string;
  header: string;
  accessor: (row: T) => React.ReactNode;
  sortable?: boolean;
  /** Raw comparable value used when this column is sorted. Defaults to the rendered accessor. */
  sortValue?: (row: T) => string | number | Date;
  headerClassName?: string;
  cellClassName?: string;
  /** Omit this column from the mobile card layout. */
  hideOnMobile?: boolean;
  /** Marks this column as the card's title in mobile layout. */
  isPrimary?: boolean;
}

export interface DataTableRowAction {
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
  destructive?: boolean;
  disabled?: boolean;
}

/** Row action icon buttons — always paired with a hover tooltip. */
function DataTableRowActions({ actions }: { actions: DataTableRowAction[] }) {
  return (
    <div className="flex items-center justify-end gap-1">
      {actions.map((action) => (
        <SimpleTooltip key={action.label} label={action.label}>
          <button
            type="button"
            disabled={action.disabled}
            onClick={(e) => {
              e.stopPropagation();
              action.onClick();
            }}
            aria-label={action.label}
            className={cn(
              'inline-flex size-8 cursor-pointer items-center justify-center rounded-[var(--radius-md)] [&_svg]:size-4',
              'transition-colors duration-[var(--duration-fast)]',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]',
              'disabled:pointer-events-none disabled:opacity-40',
              action.destructive
                ? 'text-danger-600 hover:bg-danger-50 dark:text-danger-500 dark:hover:bg-danger-500/10'
                : 'text-[var(--text-tertiary)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]'
            )}
          >
            {action.icon}
          </button>
        </SimpleTooltip>
      ))}
    </div>
  );
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  getRowId: (row: T) => string;
  className?: string;

  isLoading?: boolean;
  skeletonRows?: number;

  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: React.ReactNode;

  /** Renders a leading "SR. No." column. Defaults to true. */
  showSerialNumber?: boolean;

  /** Row-level actions, rendered right-aligned in a trailing "Action(s)" column. */
  actions?: (row: T) => DataTableRowAction[];
  onRowClick?: (row: T) => void;

  /* Selection ------------------------------------------------------- */
  selectable?: boolean;
  selectedIds?: Set<string>;
  onSelectionChange?: (ids: Set<string>) => void;
  bulkActions?: React.ReactNode;

  /* Sorting ----------------------------------------------------------- */
  sortColumn?: string;
  sortDirection?: SortDirection;
  onSortChange?: (columnId: string, direction: SortDirection) => void;

  /* Search -------------------------------------------------------------- */
  searchable?: boolean;
  searchPlaceholder?: string;
  onSearch?: (query: string) => void;
  isSearching?: boolean;
  toolbarRight?: React.ReactNode;

  /* Pagination ---------------------------------------------------------- */
  page?: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  /** Total record count — must come from the same API call as the page of data. */
  totalCount?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
}

function DataTable<T>({
  columns,
  data,
  getRowId,
  className,
  isLoading = false,
  skeletonRows = 5,
  emptyTitle = 'No records found.',
  emptyDescription,
  emptyIcon,
  showSerialNumber = true,
  actions,
  onRowClick,
  selectable = false,
  selectedIds,
  onSelectionChange,
  bulkActions,
  sortColumn: controlledSortColumn,
  sortDirection: controlledSortDirection,
  onSortChange,
  searchable = false,
  searchPlaceholder = 'Search…',
  onSearch,
  isSearching,
  toolbarRight,
  page = 1,
  pageSize = 10,
  pageSizeOptions = [10, 20, 50, 100],
  totalCount,
  onPageChange,
  onPageSizeChange,
}: DataTableProps<T>) {
  const [internalSelected, setInternalSelected] = React.useState<Set<string>>(new Set());
  const [internalSort, setInternalSort] = React.useState<{
    column: string;
    direction: SortDirection;
  } | null>(null);

  const selection = selectedIds ?? internalSelected;
  const setSelection = onSelectionChange ?? setInternalSelected;

  const sortColumn = controlledSortColumn ?? internalSort?.column;
  const sortDirection = controlledSortDirection ?? internalSort?.direction;

  const effectiveTotal = totalCount ?? data.length;
  const totalPages = Math.max(1, Math.ceil(effectiveTotal / pageSize));
  const rangeStart = effectiveTotal === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, effectiveTotal);

  const hasActions = !!actions;
  const colSpan =
    columns.length + (selectable ? 1 : 0) + (showSerialNumber ? 1 : 0) + (hasActions ? 1 : 0);

  const allSelected = data.length > 0 && data.every((row) => selection.has(getRowId(row)));
  const someSelected = data.some((row) => selection.has(getRowId(row))) && !allSelected;

  const toggleAll = () => {
    const next = new Set(selection);
    if (allSelected) {
      data.forEach((row) => next.delete(getRowId(row)));
    } else {
      data.forEach((row) => next.add(getRowId(row)));
    }
    setSelection(next);
  };

  const toggleRow = (id: string) => {
    const next = new Set(selection);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelection(next);
  };

  const handleSort = (columnId: string) => {
    const nextDirection: SortDirection =
      sortColumn === columnId && sortDirection === 'asc' ? 'desc' : 'asc';
    if (onSortChange) {
      onSortChange(columnId, nextDirection);
    } else {
      setInternalSort({ column: columnId, direction: nextDirection });
    }
  };

  // Client-side sort fallback when the caller doesn't sort server-side.
  const sortedData = React.useMemo(() => {
    if (!sortColumn || onSortChange) return data;
    const col = columns.find((c) => c.id === sortColumn);
    if (!col) return data;
    const getValue = col.sortValue ?? ((row: T) => String(col.accessor(row) ?? ''));
    const copy = [...data];
    copy.sort((a, b) => {
      const av = getValue(a);
      const bv = getValue(b);
      if (av < bv) return sortDirection === 'asc' ? -1 : 1;
      if (av > bv) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
    return copy;
  }, [data, sortColumn, sortDirection, onSortChange, columns]);

  const showToolbar = searchable || !!toolbarRight;
  const showBulkBar = selectable && selection.size > 0;

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {showToolbar && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {searchable ? (
            <SearchInput
              placeholder={searchPlaceholder}
              onChange={(v) => onSearch?.(v)}
              isLoading={isSearching}
              containerClassName="sm:max-w-xs"
            />
          ) : (
            <div />
          )}
          {toolbarRight}
        </div>
      )}

      {showBulkBar && (
        <div className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm dark:border-brand-800 dark:bg-brand-950">
          <div className="flex items-center gap-2">
            <span className="font-medium text-brand-700 dark:text-brand-300">
              {selection.size} selected
            </span>
            <button
              type="button"
              onClick={() => setSelection(new Set())}
              className="inline-flex items-center gap-0.5 text-brand-700 underline-offset-2 hover:underline dark:text-brand-300"
            >
              <X className="size-3.5" /> Clear
            </button>
          </div>
          {bulkActions && <div className="flex items-center gap-2">{bulkActions}</div>}
        </div>
      )}

      {/* Desktop / tablet table */}
      <div className="hidden overflow-x-auto rounded-[var(--radius-xl)] border border-[var(--border-primary)] sm:block">
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-[var(--border-primary)] bg-[var(--surface-secondary)]">
              {selectable && (
                <th className="w-10 px-4 py-3">
                  <Checkbox
                    checked={allSelected ? true : someSelected ? 'indeterminate' : false}
                    onCheckedChange={toggleAll}
                    aria-label="Select all rows"
                  />
                </th>
              )}
              {showSerialNumber && (
                <th className="w-16 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">
                  SR. No.
                </th>
              )}
              {columns.map((col) => (
                <th
                  key={col.id}
                  className={cn(
                    'px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]',
                    col.headerClassName
                  )}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.id)}
                      className="inline-flex cursor-pointer items-center gap-1 hover:text-[var(--text-primary)]"
                    >
                      {col.header}
                      {sortColumn === col.id ? (
                        sortDirection === 'asc' ? (
                          <ArrowUp className="size-3.5" />
                        ) : (
                          <ArrowDown className="size-3.5" />
                        )
                      ) : (
                        <ArrowUpDown className="size-3.5 opacity-40" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </th>
              ))}
              {hasActions && (
                <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">
                  {actions && data[0] && actions(data[0]).length > 1 ? 'Actions' : 'Action'}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              Array.from({ length: skeletonRows }).map((_, i) => (
                <tr key={i} className="border-b border-[var(--border-primary)] last:border-0">
                  {selectable && (
                    <td className="px-4 py-3">
                      <Skeleton className="size-4" />
                    </td>
                  )}
                  {showSerialNumber && (
                    <td className="px-4 py-3">
                      <Skeleton className="h-4 w-6" />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td key={col.id} className="px-4 py-3">
                      <Skeleton className="h-4 w-full max-w-40" />
                    </td>
                  ))}
                  {hasActions && (
                    <td className="px-4 py-3">
                      <Skeleton className="ml-auto h-4 w-16" />
                    </td>
                  )}
                </tr>
              ))
            ) : sortedData.length === 0 ? (
              <tr>
                <td colSpan={colSpan} className="p-0">
                  <EmptyState
                    title={emptyTitle}
                    description={emptyDescription}
                    icon={emptyIcon}
                    className="rounded-none border-0"
                  />
                </td>
              </tr>
            ) : (
              sortedData.map((row, index) => {
                const id = getRowId(row);
                const isSelected = selection.has(id);
                return (
                  <tr
                    key={id}
                    onClick={() => onRowClick?.(row)}
                    className={cn(
                      'border-b border-[var(--border-primary)] last:border-0',
                      'transition-colors duration-[var(--duration-fast)] hover:bg-[var(--surface-secondary)]',
                      onRowClick && 'cursor-pointer',
                      isSelected && 'bg-brand-50 dark:bg-brand-950/40'
                    )}
                  >
                    {selectable && (
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleRow(id)}
                          aria-label={`Select row ${index + 1}`}
                        />
                      </td>
                    )}
                    {showSerialNumber && (
                      <td className="px-4 py-3 text-[var(--text-tertiary)]">
                        {(page - 1) * pageSize + index + 1}
                      </td>
                    )}
                    {columns.map((col) => (
                      <td
                        key={col.id}
                        className={cn(
                          'whitespace-normal break-words px-4 py-3 align-middle text-[var(--text-primary)]',
                          col.cellClassName
                        )}
                      >
                        {col.accessor(row)}
                      </td>
                    ))}
                    {hasActions && (
                      <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                        <DataTableRowActions actions={actions!(row)} />
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile card layout */}
      <div className="flex flex-col gap-3 sm:hidden">
        {isLoading ? (
          Array.from({ length: skeletonRows }).map((_, i) => (
            <div
              key={i}
              className="rounded-[var(--radius-lg)] border border-[var(--border-primary)] p-4"
            >
              <Skeleton className="mb-2 h-4 w-1/2" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          ))
        ) : sortedData.length === 0 ? (
          <EmptyState title={emptyTitle} description={emptyDescription} icon={emptyIcon} />
        ) : (
          sortedData.map((row, index) => {
            const id = getRowId(row);
            const isSelected = selection.has(id);
            const primaryCol = columns.find((c) => c.isPrimary) ?? columns[0];
            const restCols = columns.filter((c) => c.id !== primaryCol?.id && !c.hideOnMobile);

            return (
              <div
                key={id}
                onClick={() => onRowClick?.(row)}
                className={cn(
                  'flex flex-col gap-2 rounded-[var(--radius-lg)] border border-[var(--border-primary)] bg-[var(--surface-primary)] p-4',
                  onRowClick && 'cursor-pointer',
                  isSelected && 'border-brand-300 bg-brand-50 dark:bg-brand-950/40'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    {selectable && (
                      <div onClick={(e) => e.stopPropagation()} className="pt-0.5">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => toggleRow(id)}
                          aria-label={`Select row ${index + 1}`}
                        />
                      </div>
                    )}
                    <div className="font-medium text-[var(--text-primary)]">
                      {primaryCol?.accessor(row)}
                    </div>
                  </div>
                  {hasActions && (
                    <div onClick={(e) => e.stopPropagation()}>
                      <DataTableRowActions actions={actions!(row)} />
                    </div>
                  )}
                </div>
                <dl className="grid grid-cols-1 gap-1.5 text-sm">
                  {restCols.map((col) => (
                    <div key={col.id} className="flex items-center justify-between gap-3">
                      <dt className="text-[var(--text-tertiary)]">{col.header}</dt>
                      <dd className="text-right text-[var(--text-primary)]">{col.accessor(row)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            );
          })
        )}
      </div>

      {/* Pagination */}
      {(onPageChange || onPageSizeChange) && effectiveTotal > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
          <div className="flex items-center gap-2 text-sm text-[var(--text-tertiary)]">
            <span>
              Showing {rangeStart}–{rangeEnd} of {effectiveTotal}
            </span>
            {onPageSizeChange && (
              <Select
                value={String(pageSize)}
                onValueChange={(v) => onPageSizeChange(Number(v))}
              >
                <SelectTrigger className="h-8 w-[4.5rem] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageSizeOptions.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => onPageChange?.(page - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <span className="px-2 text-sm text-[var(--text-secondary)]">
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => onPageChange?.(page + 1)}
              aria-label="Next page"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export { DataTable, DataTableRowActions };
