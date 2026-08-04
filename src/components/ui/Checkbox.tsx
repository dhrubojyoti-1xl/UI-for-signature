import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface CheckboxProps
  extends React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root> {
  label?: string;
  description?: string;
  error?: string;
}

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ className, label, description, error, id, ...props }, ref) => {
  const generatedId = React.useId();
  const checkboxId = id ?? generatedId;

  const control = (
    <CheckboxPrimitive.Root
      id={checkboxId}
      ref={ref}
      className={cn(
        'peer size-4 shrink-0 rounded-[var(--radius-sm)] border shadow-xs cursor-pointer',
        'transition-colors duration-[var(--duration-fast)] ease-[var(--ease-default)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)]',
        'disabled:cursor-not-allowed disabled:opacity-40',
        'data-[state=checked]:bg-brand-600 data-[state=checked]:border-brand-600 data-[state=checked]:text-white',
        'data-[state=indeterminate]:bg-brand-600 data-[state=indeterminate]:border-brand-600 data-[state=indeterminate]:text-white',
        'data-[state=unchecked]:bg-[var(--surface-primary)]',
        error
          ? 'border-danger-500'
          : 'border-[var(--border-secondary)]',
        className
      )}
      aria-invalid={!!error || undefined}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
        {props.checked === 'indeterminate' ? (
          <Minus className="size-3" />
        ) : (
          <Check className="size-3" />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );

  if (!label && !description) {
    return control;
  }

  return (
    <div className="flex gap-2">
      {control}
      <div className="grid gap-0.5 leading-none">
        {label && (
          <label
            htmlFor={checkboxId}
            className={cn(
              'text-sm font-medium text-[var(--text-primary)] cursor-pointer',
              'peer-disabled:cursor-not-allowed peer-disabled:opacity-40'
            )}
          >
            {label}
          </label>
        )}
        {description && (
          <p className="text-xs text-[var(--text-tertiary)]">{description}</p>
        )}
        {error && (
          <p className="text-xs text-danger-500" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
});
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
