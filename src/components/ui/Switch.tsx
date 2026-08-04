import * as React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cn } from '@/lib/utils';

export interface SwitchProps
  extends React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> {
  label?: string;
  description?: string;
}

const Switch = React.forwardRef<
  React.ElementRef<typeof SwitchPrimitive.Root>,
  SwitchProps
>(({ className, label, description, id, ...props }, ref) => {
  const generatedId = React.useId();
  const switchId = id ?? generatedId;

  const control = (
    <SwitchPrimitive.Root
      id={switchId}
      ref={ref}
      className={cn(
        'peer inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent',
        'transition-colors duration-[var(--duration-fast)] ease-[var(--ease-default)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)]',
        'disabled:cursor-not-allowed disabled:opacity-40',
        'data-[state=checked]:bg-brand-600 data-[state=unchecked]:bg-[var(--bg-tertiary)]',
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none block size-5 rounded-full bg-white shadow-lg ring-0',
          'transition-transform duration-[var(--duration-fast)] ease-[var(--ease-default)]',
          'data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0'
        )}
      />
    </SwitchPrimitive.Root>
  );

  if (!label && !description) {
    return control;
  }

  return (
    <div className="flex items-center gap-2.5">
      {control}
      <div className="grid gap-0.5 leading-none">
        {label && (
          <label
            htmlFor={switchId}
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
      </div>
    </div>
  );
});
Switch.displayName = SwitchPrimitive.Root.displayName;

export { Switch };
