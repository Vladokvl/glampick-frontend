'use client';

import React, { useState } from 'react';
import { AlertTriangle, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
  isSecretOwner?: boolean;
  isPaid?: boolean;
  onConfirmCancel: (secret?: string, reason?: string) => void;
}

export function CancelBookingModal({
  isOpen,
  onOpenChange,
  orderId,
  isCancelling,
  isSecretOwner = false,
  isPaid = false,
  onConfirmCancel,
}: CancelBookingModalProps) {
  const [secretCode, setSecretCode] = useState('');
  const [reason, setReason] = useState('');

  const handleSubmit = () => {
    onConfirmCancel(isSecretOwner ? undefined : secretCode.trim(), reason.trim());
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl border border-[#1A1A1E]/15 bg-white p-6 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-[#1A1A1E] flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-600" />
            {isPaid ? 'Запит на скасування та повернення' : 'Скасування бронювання'}
          </DialogTitle>
          <DialogDescription className="text-xs text-[#1A1A1E]/70 mt-1">
            {isPaid
              ? `Для замовлення #${orderId.slice(0, 8)} буде надіслано запит на повернення коштів хосту згідно з політикою комплексу.`
              : `Ви впевнені, що бажаєте скасувати бронювання #${orderId.slice(0, 8)}? Слот буде повернуто у відкритий продаж.`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {!isSecretOwner && (
            <div>
              <label className="text-xs font-semibold text-[#1A1A1E] mb-1.5 flex items-center gap-1.5">
                <KeyRound className="h-3.5 w-3.5 text-[#C09A18]" />
                Секретний код скасування:
              </label>
              <Input
                placeholder="Введіть код з листа-підтвердження"
                value={secretCode}
                onChange={(e) => setSecretCode(e.target.value)}
                className="h-10 text-sm"
              />
              <p className="text-[11px] text-[#1A1A1E]/50 mt-1">
                Код було надіслано на пошту замовника під час створення броні.
              </p>
            </div>
          )}

          <div>
            <label className="text-xs font-semibold text-[#1A1A1E] mb-1.5 block">
              Причина скасування (необов&apos;язково):
            </label>
            <Input
              placeholder="Наприклад: зміна планів, перенесення поїздки..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="h-10 text-sm"
            />
          </div>
        </div>

        <DialogFooter className="gap-2 mt-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="border-[#1A1A1E]/15"
          >
            Залишити як є
          </Button>
          <Button
            variant="destructive"
            onClick={handleSubmit}
            disabled={isCancelling || (!isSecretOwner && !secretCode.trim())}
            className="cursor-pointer"
          >
            {isCancelling
              ? 'Обробка...'
              : isPaid
              ? 'Надіслати запит'
              : 'Так, скасувати'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
