import * as React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Spinner } from '@/components/ui/Spinner';

export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> {
  /** Called with the debounced value after `debounceMs` of inactivity. */
  onChange?: (value: string) => void;
  /** Controlled value. If omitted, the field manages its own text state. */
  value?: string;
  /** Debounce delay in ms before onChange fires. Defaults to 300. */
  debounceMs?: number;
  /** Shows a spinner in place of the clear button while a search is in flight. */
  isLoading?: boolean;
  containerClassName?: string;
  onClear?: () => void;
}

const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      className,
      containerClassName,
      onChange,
      value,
      debounceMs = 300,
      isLoading,
      onClear,
      placeholder = 'Search…',
      id,
      ...props
    },
    ref
  ) => {
    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = React.useState(value ?? '');
    const timeoutRef = React.useRef<ReturnType<typeof setTimeout>>(undefined);
    const generatedId = React.useId();
    const inputId = id ?? generatedId;

    React.useEffect(() => {
      if (isControlled) setInternalValue(value ?? '');
    }, [isControlled, value]);

    React.useEffect(() => {
      return () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
      };
    }, []);

    const emitChange = (next: string) => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => onChange?.(next), debounceMs);
    };

    const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = e.target.value;
      setInternalValue(next);
      emitChange(next);
    };

    const handleClear = () => {
      setInternalValue('');
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      onChange?.('');
      onClear?.();
    };

    return (
      <div className={cn('relative flex w-full items-center', containerClassName)}>
        <Search
          className="pointer-events-none absolute left-3 size-4 text-[var(--text-tertiary)]"
          aria-hidden="true"
        />
        <input
          id={inputId}
          ref={ref}
          type="search"
          role="searchbox"
          value={internalValue}
          onChange={handleInput}
          placeholder={placeholder}
          className={cn(
            'h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] pl-9 pr-9 text-sm text-[var(--text-primary)]',
            'transition-colors duration-[var(--duration-fast)] ease-[var(--ease-default)]',
            'placeholder:text-[var(--text-muted)]',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:border-[var(--border-focus)]',
            'disabled:cursor-not-allowed disabled:opacity-40',
            '[&::-webkit-search-cancel-button]:appearance-none',
            className
          )}
          {...props}
        />
        <div className="absolute right-2.5 flex items-center">
          {isLoading ? (
            <Spinner size="xs" aria-label="Searching" />
          ) : internalValue ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className={cn(
                'flex size-5 cursor-pointer items-center justify-center rounded-full text-[var(--text-tertiary)]',
                'transition-colors hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-primary)]',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]'
              )}
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>
      </div>
    );
  }
);
SearchInput.displayName = 'SearchInput';

export { SearchInput };
