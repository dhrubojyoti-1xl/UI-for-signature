import * as React from 'react';
import { AlertTriangle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** e.g. "Delete Employee John" */
  title: string;
  /** Descriptive confirmation copy — never a generic "Are you sure?". */
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Danger styling for destructive actions (Delete/Remove/Disable). Defaults to true. */
  destructive?: boolean;
  /**
   * When set, the confirm button stays disabled until the user types this
   * exact string into the confirmation field (e.g. the resource's name).
   */
  confirmationPhrase?: string;
  confirmationLabel?: string;
  isLoading?: boolean;
  onConfirm: () => void | Promise<void>;
}

/**
 * Confirmation modal for destructive actions. Never wraps a native
 * confirm()/alert() — always this descriptive, on-brand dialog instead.
 */
function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = true,
  confirmationPhrase,
  confirmationLabel,
  isLoading = false,
  onConfirm,
}: ConfirmDialogProps) {
  const [typedValue, setTypedValue] = React.useState('');

  // Reopening the dialog clears previous input/error state.
  React.useEffect(() => {
    if (open) setTypedValue('');
  }, [open]);

  const requiresTypedConfirmation = !!confirmationPhrase;
  const isConfirmDisabled =
    isLoading || (requiresTypedConfirmation && typedValue !== confirmationPhrase);

  const handleConfirm = async () => {
    if (isConfirmDisabled) return;
    await onConfirm();
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isLoading && onOpenChange(next)}>
      <DialogContent
        className="max-w-md"
        onEscapeKeyDown={(e) => isLoading && e.preventDefault()}
        onPointerDownOutside={(e) => isLoading && e.preventDefault()}
      >
        <DialogHeader>
          <div className="flex items-start gap-3">
            {destructive && (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-danger-50 text-danger-600 dark:bg-danger-500/10">
                <AlertTriangle className="size-5" />
              </span>
            )}
            <div className="flex flex-col gap-1">
              <DialogTitle>{title}</DialogTitle>
              <DialogDescription>{description}</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {requiresTypedConfirmation && (
          <div className="mb-2">
            <Input
              label={confirmationLabel ?? `Type "${confirmationPhrase}" to confirm`}
              value={typedValue}
              onChange={(e) => setTypedValue(e.target.value)}
              placeholder={confirmationPhrase}
              autoComplete="off"
              autoFocus
            />
          </div>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'danger' : 'default'}
            onClick={handleConfirm}
            isLoading={isLoading}
            disabled={isConfirmDisabled}
          >
            {confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export { ConfirmDialog };
