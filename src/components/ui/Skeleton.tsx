import * as React from 'react';
import { cn } from '@/lib/utils';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Convenience shape presets; ignored if you supply your own className sizing. */
  variant?: 'text' | 'circular' | 'rectangular';
}

function Skeleton({ className, variant = 'rectangular', ...props }: SkeletonProps) {
  return (
    <div
      className={cn(
        'animate-pulse bg-[var(--bg-tertiary)]',
        variant === 'text' && 'h-4 w-full rounded-[var(--radius-sm)]',
        variant === 'circular' && 'rounded-full',
        variant === 'rectangular' && 'rounded-[var(--radius-md)]',
        className
      )}
      aria-hidden="true"
      {...props}
    />
  );
}

export { Skeleton };
