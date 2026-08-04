import * as React from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import { cva, type VariantProps } from 'class-variance-authority';
import { CheckCircle2, X, XCircle, AlertTriangle, Info } from 'lucide-react';
import { cn } from '@/lib/utils';

const ToastProvider = ToastPrimitive.Provider;

const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Viewport
    ref={ref}
    className={cn(
      'fixed top-0 right-0 z-[var(--z-toast)] flex max-h-screen w-full flex-col gap-2 p-4 sm:max-w-[26rem]',
      className
    )}
    {...props}
  />
));
ToastViewport.displayName = ToastPrimitive.Viewport.displayName;

const toastVariants = cva(
  [
    'group pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-[var(--radius-lg)] border p-4 shadow-lg',
    'data-[state=open]:animate-[toast-slide-in_var(--duration-normal)_var(--ease-out)]',
    'data-[state=closed]:animate-[toast-slide-out_var(--duration-fast)_var(--ease-in)]',
    'data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)]',
    'data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-transform',
    'data-[swipe=end]:animate-[toast-slide-out_var(--duration-fast)_var(--ease-in)]',
  ],
  {
    variants: {
      variant: {
        default:
          'border-[var(--border-primary)] bg-[var(--surface-elevated)] text-[var(--text-primary)]',
        success:
          'border-success-500/20 bg-[var(--surface-elevated)] text-[var(--text-primary)]',
        error:
          'border-danger-500/20 bg-[var(--surface-elevated)] text-[var(--text-primary)]',
        warning:
          'border-warning-500/20 bg-[var(--surface-elevated)] text-[var(--text-primary)]',
        info: 'border-brand-500/20 bg-[var(--surface-elevated)] text-[var(--text-primary)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

const toastIcon: Record<NonNullable<VariantProps<typeof toastVariants>['variant']>, React.ReactNode> = {
  default: <Info className="size-5 text-[var(--text-tertiary)]" />,
  success: <CheckCircle2 className="size-5 text-success-500" />,
  error: <XCircle className="size-5 text-danger-500" />,
  warning: <AlertTriangle className="size-5 text-warning-500" />,
  info: <Info className="size-5 text-brand-500" />,
};

const ToastRoot = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Root> & VariantProps<typeof toastVariants>
>(({ className, variant = 'default', children, ...props }, ref) => (
  <ToastPrimitive.Root
    ref={ref}
    className={cn(toastVariants({ variant, className }))}
    {...props}
  >
    <span className="shrink-0 pt-0.5" aria-hidden="true">
      {toastIcon[variant ?? 'default']}
    </span>
    <div className="flex-1 min-w-0">{children}</div>
  </ToastPrimitive.Root>
));
ToastRoot.displayName = ToastPrimitive.Root.displayName;

const ToastAction = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Action>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Action
    ref={ref}
    className={cn(
      'inline-flex h-8 shrink-0 cursor-pointer items-center rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-transparent px-3 text-sm font-medium text-[var(--text-primary)]',
      'transition-colors hover:bg-[var(--bg-tertiary)]',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]',
      className
    )}
    {...props}
  />
));
ToastAction.displayName = ToastPrimitive.Action.displayName;

const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Close>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Close
    ref={ref}
    className={cn(
      'absolute right-2 top-2 cursor-pointer rounded-[var(--radius-sm)] p-1 text-[var(--text-tertiary)] opacity-0',
      'transition-opacity hover:text-[var(--text-primary)] group-hover:opacity-100 focus:opacity-100',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)]',
      className
    )}
    {...props}
  >
    <X className="size-4" />
  </ToastPrimitive.Close>
));
ToastClose.displayName = ToastPrimitive.Close.displayName;

const ToastTitle = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Title>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Title
    ref={ref}
    className={cn('text-sm font-semibold text-[var(--text-primary)]', className)}
    {...props}
  />
));
ToastTitle.displayName = ToastPrimitive.Title.displayName;

const ToastDescription = React.forwardRef<
  React.ElementRef<typeof ToastPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Description>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Description
    ref={ref}
    className={cn('mt-1 text-sm text-[var(--text-secondary)]', className)}
    {...props}
  />
));
ToastDescription.displayName = ToastPrimitive.Description.displayName;

/* -------------------------------------------------------------------------
 * Imperative toast() API + <Toaster /> renderer
 * ---------------------------------------------------------------------- */

export type ToastVariant = NonNullable<VariantProps<typeof toastVariants>['variant']>;

export interface ToastOptions {
  title: React.ReactNode;
  description?: React.ReactNode;
  variant?: ToastVariant;
  /** Milliseconds before auto-dismiss. Defaults to 5000; pass Infinity to disable. */
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastState extends ToastOptions {
  id: string;
  open: boolean;
}

type Listener = (toasts: ToastState[]) => void;

let toasts: ToastState[] = [];
const listeners = new Set<Listener>();

function emit() {
  listeners.forEach((listener) => listener(toasts));
}

function dismissToast(id: string) {
  toasts = toasts.map((t) => (t.id === id ? { ...t, open: false } : t));
  emit();
  window.setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, 250);
}

function toast(options: ToastOptions) {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const next: ToastState = { id, open: true, duration: 5000, ...options };
  toasts = [...toasts, next];
  emit();
  return {
    id,
    dismiss: () => dismissToast(id),
  };
}

toast.success = (title: React.ReactNode, description?: React.ReactNode) =>
  toast({ title, description, variant: 'success' });
toast.error = (title: React.ReactNode, description?: React.ReactNode) =>
  toast({ title, description, variant: 'error' });
toast.warning = (title: React.ReactNode, description?: React.ReactNode) =>
  toast({ title, description, variant: 'warning' });
toast.info = (title: React.ReactNode, description?: React.ReactNode) =>
  toast({ title, description, variant: 'info' });

function useToast() {
  const [state, setState] = React.useState<ToastState[]>(toasts);

  React.useEffect(() => {
    listeners.add(setState);
    return () => {
      listeners.delete(setState);
    };
  }, []);

  return { toasts: state, toast, dismiss: dismissToast };
}

/** Mount once near the root of the app, alongside ToastProvider context. */
function Toaster() {
  const { toasts: items, dismiss } = useToast();

  return (
    <ToastProvider swipeDirection="right">
      {items.map(({ id, title, description, variant, duration, action, open }) => (
        <ToastRoot
          key={id}
          variant={variant}
          open={open}
          duration={duration === Infinity ? undefined : duration}
          onOpenChange={(isOpen) => {
            if (!isOpen) dismiss(id);
          }}
        >
          <ToastTitle>{title}</ToastTitle>
          {description && <ToastDescription>{description}</ToastDescription>}
          {action && (
            <ToastAction altText={action.label} onClick={action.onClick} className="mt-2">
              {action.label}
            </ToastAction>
          )}
          <ToastClose aria-label="Close" />
        </ToastRoot>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
}

export {
  ToastProvider,
  ToastViewport,
  ToastRoot as Toast,
  ToastAction,
  ToastClose,
  ToastTitle,
  ToastDescription,
  toastVariants,
  toast,
  useToast,
  Toaster,
};
