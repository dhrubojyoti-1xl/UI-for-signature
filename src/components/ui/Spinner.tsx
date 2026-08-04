import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const spinnerVariants = cva('animate-spin text-[var(--text-tertiary)]', {
  variants: {
    size: {
      xs: 'size-3',
      sm: 'size-4',
      md: 'size-6',
      lg: 'size-8',
      xl: 'size-12',
    },
    tone: {
      default: 'text-[var(--text-tertiary)]',
      brand: 'text-brand-600',
      white: 'text-white',
    },
  },
  defaultVariants: {
    size: 'md',
    tone: 'default',
  },
});

export interface SpinnerProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof spinnerVariants> {
  label?: string;
}

function Spinner({ className, size, tone, label = 'Loading', ...props }: SpinnerProps) {
  return (
    <span role="status" className={cn('inline-flex', className)} {...props}>
      <Loader2 className={cn(spinnerVariants({ size, tone }))} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export { Spinner, spinnerVariants };
