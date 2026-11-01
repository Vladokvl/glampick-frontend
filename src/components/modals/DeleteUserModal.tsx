'use client';

import React from 'react';
import { User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { AlertTriangle } from 'lucide-react';

interface DeleteUserModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onConfirmDelete: (userId: string) => Promise<void>;
  isDeleting: boolean;
}

export function DeleteUserModal({
  isOpen,
  onOpenChange,
  user,
  onConfirmDelete,
  isDeleting,
}: DeleteUserModalProps) {
  if (!user) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            Видалення акаунту
          </DialogTitle>
          <DialogDescription>
            Ви впевнені, що бажаєте видалити користувача{' '}
            <span className="font-semibold text-slate-800">{user.name}</span> ({user.email})?
            Цю дію неможливо скасувати.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-2 mt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
          >
            Скасувати
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => onConfirmDelete(user.id)}
            disabled={isDeleting}
          >
            {isDeleting ? 'Видалення...' : 'Так, видалити користувача'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
