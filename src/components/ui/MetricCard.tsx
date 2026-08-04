import * as React from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/Skeleton';

export interface MetricCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  /** Percentage change vs. the previous period, e.g. 12.4 or -3.1. */
  trend?: number;
  trendLabel?: string;
  isLoading?: boolean;
  /** Makes the whole card clickable — required if it navigates to a list page. */
  onClick?: () => void;
  tone?: 'default' | 'brand' | 'success' | 'warning' | 'danger';
}

const toneStyles: Record<NonNullable<MetricCardProps['tone']>, string> = {
  default: 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)]',
  brand: 'bg-brand-50 text-brand-600 dark:bg-brand-950 dark:text-brand-400',
  success: 'bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-500',
  warning: 'bg-warning-50 text-warning-600 dark:bg-warning-500/10 dark:text-warning-500',
  danger: 'bg-danger-50 text-danger-600 dark:bg-danger-500/10 dark:text-danger-500',
};

const cardBaseClasses =
  'rounded-[var(--radius-xl)] border border-[var(--border-primary)] bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-sm p-5';

/**
 * Dashboard stat card. If `onClick` is provided it renders as a real button
 * so it is keyboard reachable — stat cards that link to a list page must be
 * clickable, not decorative.
 */
function MetricCard({
  className,
  label,
  value,
  icon,
  trend,
  trendLabel,
  isLoading,
  onClick,
  tone = 'brand',
  ...props
}: MetricCardProps) {
  const isPositive = typeof trend === 'number' && trend > 0;
  const isNegative = typeof trend === 'number' && trend < 0;
  const isFlat = trend === 0;

  const content = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-[var(--text-tertiary)]">{label}</span>
        {icon && (
          <span
            className={cn(
              'flex size-9 shrink-0 items-center justify-center rounded-[var(--radius-lg)] [&_svg]:size-4.5',
              toneStyles[tone]
            )}
            aria-hidden="true"
          >
            {icon}
          </span>
        )}
      </div>

      <div className="mt-3">
        {isLoading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <span className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            {value}
          </span>
        )}
      </div>

      {typeof trend === 'number' && !isLoading && (
        <div className="mt-2 flex items-center gap-1 text-xs font-medium">
          <span
            className={cn(
              'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5',
              isPositive && 'bg-success-50 text-success-600 dark:bg-success-500/10 dark:text-success-500',
              isNegative && 'bg-danger-50 text-danger-600 dark:bg-danger-500/10 dark:text-danger-500',
              isFlat && 'bg-[var(--bg-tertiary)] text-[var(--text-tertiary)]'
            )}
          >
            {isPositive && <TrendingUp className="size-3" />}
            {isNegative && <TrendingDown className="size-3" />}
            {isFlat && <Minus className="size-3" />}
            {isPositive ? '+' : ''}
            {trend}%
          </span>
          {trendLabel && <span className="text-[var(--text-tertiary)]">{trendLabel}</span>}
        </div>
      )}
    </>
  );

  if (onClick) {
    return (
      <div className={cn(cardBaseClasses, 'p-0', className)} {...props}>
        <button
          type="button"
          onClick={onClick}
          className={cn(
            'flex w-full cursor-pointer flex-col p-5 text-left',
            'transition-transform duration-[var(--duration-fast)] hover:-translate-y-0.5',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 rounded-[var(--radius-xl)]'
          )}
        >
          {content}
        </button>
      </div>
    );
  }

  return (
    <div className={cn(cardBaseClasses, className)} {...props}>
      {content}
    </div>
  );
}

export { MetricCard };
