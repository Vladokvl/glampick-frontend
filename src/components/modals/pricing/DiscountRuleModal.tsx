'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Tag, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { FormFieldTooltip } from '@/components/ui/FormFieldTooltip';
import { adminApi } from '@/lib/api/admin';
import { Accommodation } from '@/lib/types';

export interface DiscountRuleModalProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  locationId: string;
  accommodations?: Accommodation[];
  initialData?: any;
  onSuccess?: () => void;
}

export function DiscountRuleModal({
  isOpen,
  onOpenChange,
  onClose,
  locationId,
  initialData,
  onSuccess,
}: DiscountRuleModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [discountType, setDiscountType] = useState<'LENGTH_OF_STAY' | 'EARLY_BIRD' | 'LAST_MINUTE'>(
    'LENGTH_OF_STAY'
  );
  const [thresholdValue, setThresholdValue] = useState('3');
  const [discountPercent, setDiscountPercent] = useState('10');

  const handleOpenChange = (open: boolean) => {
    onOpenChange?.(open);
    if (!open) {
      onClose?.();
    }
  };

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setName(initialData.name || '');
        setDiscountType(initialData.type || 'LENGTH_OF_STAY');
        setThresholdValue(
          initialData.thresholdValue != null ? String(initialData.thresholdValue) : '3'
        );
        setDiscountPercent(
          initialData.discountPercent != null ? String(initialData.discountPercent) : '10'
        );
      } else {
        setName('');
        setDiscountType('LENGTH_OF_STAY');
        setThresholdValue('3');
        setDiscountPercent('10');
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Введіть назву правила знижки');
      return;
    }

    const thresholdNum = parseInt(thresholdValue, 10);
    if (isNaN(thresholdNum) || thresholdNum < 1) {
      toast.error('Вкажіть поріг ночей або днів (від 1)');
      return;
    }

    const percentNum = parseFloat(discountPercent);
    if (isNaN(percentNum) || percentNum < 1 || percentNum > 100) {
      toast.error('Вкажіть відсоток знижки від 1% до 100%');
      return;
    }

    const payload = {
      name: name.trim(),
      type: discountType,
      discountPercent: percentNum,
      thresholdValue: thresholdNum,
      isActive: true,
    };

    try {
      setIsSubmitting(true);
      await adminApi.createDiscountRule(locationId, payload);
      toast.success('Правило знижки успішно створено');
      onSuccess?.();
      handleOpenChange(false);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Помилка створення знижки';
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[480px] rounded-2xl border border-[#1A1A1E]/15 bg-white p-6 shadow-xl">
        <DialogHeader>
          <div className="flex items-center space-x-2 text-[#1A1A1E]">
            <Tag className="h-5 w-5 text-[#C09A18]" />
            <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1E]">Створити правило знижки</DialogTitle>
          </div>
          <DialogDescription className="text-xs text-[#1A1A1E]/60">
            Налаштуйте автоматичні знижки для тривалого перебування або завчасного бронювання.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div>
            <div className="flex items-center gap-1 mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
                Назва знижки <span className="text-rose-500">*</span>
              </label>
              <FormFieldTooltip content="Назва знижки, яка буде відображатися клієнту в чеку або калькуляторі бронювання." />
            </div>
            <input
              type="text"
              required
              placeholder="напр. Відпочинок від 3-х діб (-10%)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#1A1A1E]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1A1E] placeholder:text-[#1A1A1E]/30 focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
            />
          </div>

          <div>
            <div className="flex items-center gap-1 mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
                Тип умови
              </label>
              <FormFieldTooltip content="Оберіть тригер: кількість заброньованих ночей або кількість днів до дати заїзду." />
            </div>
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value as any)}
              className="w-full rounded-xl border border-[#1A1A1E]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1A1E] focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all cursor-pointer"
            >
              <option value="LENGTH_OF_STAY">Тривале проживання (від N ночей)</option>
              <option value="EARLY_BIRD">Раннє бронювання (за N днів до заїзду)</option>
              <option value="LAST_MINUTE">Гарячі дати (менш ніж за N днів)</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center gap-1 mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
                  {discountType === 'LENGTH_OF_STAY' ? 'Мін. ночей' : 'Кількість днів'}{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <FormFieldTooltip content={discountType === 'LENGTH_OF_STAY' ? 'Мінімальна тривалість проживання, починаючи з якої діє знижка.' : 'Кількість днів до заїзду.'} />
              </div>
              <input
                type="number"
                required
                min="1"
                value={thresholdValue}
                onChange={(e) => setThresholdValue(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-[#1A1A1E]/15 bg-white px-3.5 py-2 text-sm text-[#1A1A1E] focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
              />
            </div>

            <div>
              <div className="flex items-center gap-1 mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
                  Знижка, % <span className="text-rose-500">*</span>
                </label>
                <FormFieldTooltip content="Відсоток, що автоматично вираховується від загальної вартості замовлення." />
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-2 text-[#1A1A1E]/40 text-sm font-semibold">%</span>
                <input
                  type="number"
                  required
                  min="1"
                  max="100"
                  value={discountPercent}
                  onChange={(e) => setDiscountPercent(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[#1A1A1E]/15 bg-white pl-8 pr-3.5 py-2 text-sm text-[#1A1A1E] focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
                />
              </div>
            </div>
          </div>

          <DialogFooter className="pt-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleOpenChange(false)}
              className="rounded-xl border border-[#1A1A1E]/15 px-4 py-2 text-sm font-semibold text-[#1A1A1E] hover:bg-[#ECECEE]/50 transition-colors disabled:opacity-50 cursor-pointer"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-xl bg-[#C09A18] hover:bg-[#A88512] px-5 py-2 text-sm font-semibold text-[#1A1A1E] shadow-xs active:scale-[0.98] transition-all disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#1A1A1E]" />}
              Створити знижку
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
