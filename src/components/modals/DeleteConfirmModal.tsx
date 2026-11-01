'use client';

import * as React from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export interface DeleteConfirmModalProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  title: string;
  description: string;
  itemName?: string;
  isLoading?: boolean;
  onConfirm: () => Promise<void> | void;
}

export function DeleteConfirmModal({
  isOpen,
  onOpenChange,
  onClose,
  title,
  description,
  itemName,
  isLoading = false,
  onConfirm,
}: DeleteConfirmModalProps) {
  const [internalLoading, setInternalLoading] = React.useState(false);
  const isPending = isLoading || internalLoading;

  const handleOpenChange = (open: boolean) => {
    onOpenChange?.(open);
    if (!open) onClose?.();
  };

  const handleConfirm = async () => {
    try {
      setInternalLoading(true);
      await onConfirm();
    } finally {
      setInternalLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={isPending ? () => {} : handleOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl border border-[#1A1A1E]/15 bg-white p-6 shadow-xl">
        <DialogHeader className="gap-3 text-left">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1E]">
              {title}
            </DialogTitle>
          </div>

          <DialogDescription className="text-sm leading-relaxed text-[#1A1A1E]/70">
            {description}
          </DialogDescription>
        </DialogHeader>

        {itemName && (
          <div className="rounded-xl border border-[#1A1A1E]/15 bg-[#F5F5F7] px-3.5 py-2.5 text-sm font-semibold text-[#1A1A1E] break-words">
            {itemName}
          </div>
        )}

        <DialogFooter className="mt-2 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end sm:gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={isPending}
            className="border-[#1A1A1E]/15 text-[#1A1A1E] hover:bg-[#ECECEE]/50 font-semibold"
          >
            Скасувати
          </Button>

          <Button
            type="button"
            variant="destructive"
            onClick={handleConfirm}
            disabled={isPending}
            className="gap-2 bg-red-600 text-white hover:bg-red-700 font-semibold active:scale-[0.98] shadow-xs cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
            {isPending ? 'Видалення...' : 'Видалити'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default DeleteConfirmModal;