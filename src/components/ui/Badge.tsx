import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border font-medium whitespace-nowrap w-fit',
  {
    variants: {
      variant: {
        default:
          'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] border-[var(--border-primary)]',
        brand: 'bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-950 dark:text-brand-300 dark:border-brand-800',
        success:
          'bg-success-50 text-success-700 border-success-500/20 dark:bg-success-500/10 dark:text-success-500',
        warning:
          'bg-warning-50 text-warning-600 border-warning-500/20 dark:bg-warning-500/10 dark:text-warning-500',
        danger:
          'bg-danger-50 text-danger-600 border-danger-500/20 dark:bg-danger-500/10 dark:text-danger-500',
        info: 'bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-950 dark:text-brand-300 dark:border-brand-800',
        outline: 'bg-transparent text-[var(--text-secondary)] border-[var(--border-secondary)]',
      },
      size: {
        sm: 'px-1.5 py-0.5 text-2xs [&_svg]:size-3',
        md: 'px-2 py-0.5 text-xs [&_svg]:size-3',
        lg: 'px-2.5 py-1 text-sm [&_svg]:size-3.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'md',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  /** Renders a small status dot before the label. */
  dot?: boolean;
}

function Badge({ className, variant, size, dot, children, ...props }: BadgeProps) {
  return (
    <span className={cn(badgeVariants({ variant, size, className }))} {...props}>
      {dot && (
        <span
          className={cn(
            'size-1.5 shrink-0 rounded-full',
            variant === 'success' && 'bg-success-500',
            variant === 'warning' && 'bg-warning-500',
            variant === 'danger' && 'bg-danger-500',
            (variant === 'brand' || variant === 'info') && 'bg-brand-500',
            (!variant || variant === 'default' || variant === 'outline') &&
              'bg-[var(--text-tertiary)]'
          )}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
