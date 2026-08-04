import * as React from 'react';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/Label';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  /** Field-specific error message, shown directly below the field. Also sets aria-invalid. */
  error?: string;
  /** Helper copy shown below the field when there is no error. */
  description?: string;
  required?: boolean;
  /** Shows a live "n / maxLength" counter. Requires maxLength to be set. */
  showCharCount?: boolean;
  containerClassName?: string;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      className,
      containerClassName,
      label,
      error,
      description,
      required,
      showCharCount,
      maxLength,
      id,
      value,
      defaultValue,
      onChange,
      ...props
    },
    ref
  ) => {
    const generatedId = React.useId();
    const textareaId = id ?? generatedId;
    const descriptionId = description ? `${textareaId}-description` : undefined;
    const errorId = error ? `${textareaId}-error` : undefined;

    const [count, setCount] = React.useState(
      typeof value === 'string'
        ? value.length
        : typeof defaultValue === 'string'
          ? defaultValue.length
          : 0
    );

    React.useEffect(() => {
      if (typeof value === 'string') setCount(value.length);
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setCount(e.target.value.length);
      onChange?.(e);
    };

    return (
      <div className={cn('flex flex-col gap-1.5', containerClassName)}>
        {label && (
          <Label htmlFor={textareaId} required={required}>
            {label}
          </Label>
        )}
        <textarea
          id={textareaId}
          className={cn(
            'flex min-h-[6rem] max-h-[16rem] w-full resize-y rounded-[var(--radius-md)] border bg-[var(--surface-primary)] px-3 py-2 text-sm text-[var(--text-primary)]',
            'transition-colors duration-[var(--duration-fast)] ease-[var(--ease-default)]',
            'placeholder:text-[var(--text-muted)]',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-primary)]',
            'disabled:cursor-not-allowed disabled:opacity-40',
            error
              ? 'border-danger-500 focus-visible:ring-danger-500'
              : 'border-[var(--border-primary)] focus-visible:ring-[var(--border-focus)] focus-visible:border-[var(--border-focus)]',
            className
          )}
          ref={ref}
          required={required}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          onChange={handleChange}
          aria-invalid={!!error || undefined}
          aria-describedby={cn(descriptionId, errorId) || undefined}
          {...props}
        />
        <div className="flex items-start justify-between gap-2">
          <div>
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
          {showCharCount && maxLength !== undefined && (
            <span
              className={cn(
                'shrink-0 text-xs tabular-nums text-[var(--text-tertiary)]',
                count >= maxLength && 'text-danger-500'
              )}
            >
              {count} / {maxLength}
            </span>
          )}
        </div>
      </div>
    );
  }
);
Textarea.displayName = 'Textarea';

export { Textarea };
