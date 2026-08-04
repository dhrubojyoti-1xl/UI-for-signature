import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/Label';

const inputVariants = cva(
  [
    'flex w-full rounded-[var(--radius-md)] border bg-[var(--surface-primary)] text-[var(--text-primary)]',
    'transition-colors duration-[var(--duration-fast)] ease-[var(--ease-default)]',
    'placeholder:text-[var(--text-muted)]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)]',
    'disabled:cursor-not-allowed disabled:opacity-40',
    'file:border-0 file:bg-transparent file:text-sm file:font-medium',
  ],
  {
    variants: {
      inputSize: {
        sm: 'h-8 px-2.5 text-xs',
        md: 'h-10 px-3 text-sm',
        lg: 'h-12 px-4 text-base',
      },
      hasError: {
        true: 'border-danger-500 focus-visible:ring-danger-500',
        false: 'border-[var(--border-primary)] focus-visible:ring-[var(--border-focus)] focus-visible:border-[var(--border-focus)]',
      },
    },
    defaultVariants: {
      inputSize: 'md',
      hasError: false,
    },
  }
);

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'>,
    VariantProps<typeof inputVariants> {
  label?: string;
  /** Field-specific error message, shown directly below the field. Also sets aria-invalid. */
  error?: string;
  /** Helper copy shown below the field when there is no error. */
  description?: string;
  required?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerClassName?: string;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      containerClassName,
      inputSize,
      type = 'text',
      label,
      error,
      description,
      required,
      leftIcon,
      rightIcon,
      id,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? generatedId;
    const descriptionId = description ? `${inputId}-description` : undefined;
    const errorId = error ? `${inputId}-error` : undefined;

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label && (
          <Label htmlFor={inputId} required={required}>
            {label}
          </Label>
        )}
        <div className="relative flex items-center">
          {leftIcon && (
            <span
              className="pointer-events-none absolute left-3 flex items-center text-[var(--text-tertiary)] [&_svg]:size-4"
              aria-hidden="true"
            >
              {leftIcon}
            </span>
          )}
          <input
            id={inputId}
            type={type}
            className={cn(
              inputVariants({ inputSize, hasError: !!error }),
              leftIcon && 'pl-9',
              rightIcon && 'pr-9',
              className
            )}
            ref={ref}
            required={required}
            aria-invalid={!!error || undefined}
            aria-describedby={cn(descriptionId, errorId) || undefined}
            {...props}
          />
          {rightIcon && (
            <span
              className="absolute right-3 flex items-center text-[var(--text-tertiary)] [&_svg]:size-4"
              aria-hidden="true"
            >
              {rightIcon}
            </span>
          )}
        </div>
        {error ? (
          <p id={errorId} className="text-xs text-danger-500" role="alert">
            {error}
          </p>
        ) : description ? (
          <p id={descriptionId} className="text-xs text-[var(--text-tertiary)]">
            {description}
          </p>
        ) : null}
      </div>
    );
  }
);
Input.displayName = 'Input';

export { Input, inputVariants };
