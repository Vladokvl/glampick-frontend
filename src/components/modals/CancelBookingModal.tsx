'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

interface CancelBookingModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  orderId: string;
  isCancelling: boolean;
  onConfirmCancel: () => void;
}

export function CancelBookingModal({
  isOpen,
  onOpenChange,
  orderId,
  isCancelling,
  onConfirmCancel,
}: CancelBookingModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-stone-900 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            Скасування бронювання
          </DialogTitle>
          <DialogDescription>
            Ви впевнені, що бажаєте скасувати бронювання #{orderId}? Слот буде повернуто у відкритий доступ.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-2 mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Залишити як є
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirmCancel}
            disabled={isCancelling}
          >
            {isCancelling ? 'Скасування...' : 'Так, скасувати'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
