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
import { AlertTriangle, ShieldBan } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';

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
  const { user: currentUser } = useAuthStore();
  if (!user) return null;

  const isSelf = currentUser?.id === user.id;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-[#161618] flex items-center gap-2">
            {isSelf ? (
              <ShieldBan className="h-5 w-5 text-[#C09A18]" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-red-600" />
            )}
            {isSelf ? 'Заборона видалення' : 'Видалення акаунту'}
          </DialogTitle>
          <DialogDescription className="space-y-3 pt-2">
            {isSelf ? (
              <div className="rounded-lg bg-[#C09A18]/10 border border-[#C09A18]/30 p-3 text-xs text-[#161618]">
                <strong>Увага:</strong> Ви не можете видалити власний обліковий запис Супер-Адміністратора, під яким ви зараз авторизовані.
              </div>
            ) : (
              <>
                <p>
                  Ви впевнені, що бажаєте видалити користувача{' '}
                  <span className="font-semibold text-[#161618]">{user.name}</span> ({user.email})?
                </p>
                <p className="text-xs text-[#161618]/70 bg-stone-100 p-2.5 rounded-lg border border-[#161618]/10">
                  🛡️ <strong>Захист даних:</strong> Якщо цей користувач володіє локаціями або має активні/історичні замовлення, система заблокує повне видалення для збереження фінансової звітності.
                </p>
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="gap-2 mt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
            className="border-[#161618]/15 text-[#161618]"
          >
            {isSelf ? 'Зрозуміло' : 'Скасувати'}
          </Button>
          {!isSelf && (
            <Button
              type="button"
              variant="destructive"
              onClick={() => onConfirmDelete(user.id)}
              disabled={isDeleting}
            >
              {isDeleting ? 'Видалення...' : 'Так, видалити користувача'}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
