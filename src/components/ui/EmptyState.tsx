import * as React from 'react';
import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button, type ButtonProps } from '@/components/ui/Button';

export interface EmptyStateAction {
  label: string;
  onClick?: () => void;
  href?: string;
  variant?: ButtonProps['variant'];
  icon?: React.ReactNode;
}

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: EmptyStateAction;
  secondaryAction?: EmptyStateAction;
}

/**
 * Standard "no records found" state. Keep the title/description wording
 * consistent across list/table pages per product copy guidelines.
 */
const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  ({ className, icon, title, description, action, secondaryAction, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-[var(--radius-xl)] border border-dashed border-[var(--border-primary)] bg-[var(--surface-secondary)] px-6 py-16 text-center',
        className
      )}
      {...props}
    >
      <span className="flex size-12 items-center justify-center rounded-full bg-[var(--bg-tertiary)] text-[var(--text-tertiary)] [&_svg]:size-6">
        {icon ?? <Inbox />}
      </span>
      <div className="flex flex-col gap-1">
        <h3 className="text-sm font-semibold text-[var(--text-primary)]">{title}</h3>
        {description && (
          <p className="max-w-sm text-sm text-[var(--text-tertiary)]">{description}</p>
        )}
      </div>
      {(action || secondaryAction) && (
        <div className="mt-2 flex items-center gap-2">
          {secondaryAction && (
            <Button
              variant={secondaryAction.variant ?? 'outline'}
              size="sm"
              onClick={secondaryAction.onClick}
              leftIcon={secondaryAction.icon}
              {...(secondaryAction.href ? { asChild: true } : {})}
            >
              {secondaryAction.href ? (
                <a href={secondaryAction.href}>{secondaryAction.label}</a>
              ) : (
                secondaryAction.label
              )}
            </Button>
          )}
          {action && (
            <Button
              variant={action.variant ?? 'default'}
              size="sm"
              onClick={action.onClick}
              leftIcon={action.icon}
              {...(action.href ? { asChild: true } : {})}
            >
              {action.href ? <a href={action.href}>{action.label}</a> : action.label}
            </Button>
          )}
        </div>
      )}
    </div>
  )
);
EmptyState.displayName = 'EmptyState';

export { EmptyState };
