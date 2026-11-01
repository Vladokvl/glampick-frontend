'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { adminApi } from '@/lib/api/admin';
import { toast } from 'sonner';
import { Loader2, Layers } from 'lucide-react';

interface CreateSharedAssetModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  locationId: string;
  onSuccess: () => void;
}

export function CreateSharedAssetModal({
  isOpen,
  onOpenChange,
  locationId,
  onSuccess,
}: CreateSharedAssetModalProps) {
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName('');
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error('Будь ласка, вкажіть назву ресурсу');
      return;
    }

    setIsSubmitting(true);
    try {
      await adminApi.createSharedAsset(locationId, trimmedName);
      toast.success('Спільний ресурс успішно створено');
      onSuccess();
      onOpenChange(false);
    } catch (error: any) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Не вдалося створити спільний ресурс';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl border border-[#1A1A1E]/15 bg-white p-6 shadow-xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C09A18]/15 text-[#8F7210]">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1E]">
                Новий спільний ресурс
              </DialogTitle>
              <DialogDescription className="mt-0.5 text-xs text-[#1A1A1E]/60">
                Фізичний об’єкт або локація для уникнення накладок у бронюваннях
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div className="space-y-2">
            <label
              htmlFor="asset-name"
              className="text-xs font-bold uppercase tracking-wider text-[#1A1A1E]"
            >
              Назва ресурсу <span className="text-red-500">*</span>
            </label>
            <input
              id="asset-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="наприклад, Чаша чану на терасі №1"
              disabled={isSubmitting}
              autoFocus
              className="w-full rounded-xl border border-[#1A1A1E]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1A1E] placeholder:text-[#1A1A1E]/30 focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 disabled:bg-[#ECECEE]/50 disabled:text-[#1A1A1E]/40 transition-all"
            />
            <p className="text-xs text-[#1A1A1E]/60">
              Прив’яжіть цей ресурс до будиночка або окремої послуги, щоб блокувати
              повторне бронювання на однаковий проміжок часу.
            </p>
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
              className="inline-flex items-center justify-center rounded-xl border border-[#1A1A1E]/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#1A1A1E] transition-colors hover:bg-[#ECECEE]/50 disabled:opacity-50"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !name.trim()}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C09A18] hover:bg-[#A88512] px-5 py-2.5 text-sm font-semibold text-[#1A1A1E] shadow-xs active:scale-[0.98] transition-all disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin text-[#1A1A1E]" />}
              <span>Створити ресурс</span>
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}