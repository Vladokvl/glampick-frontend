'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Layers, Loader2, Users, Home, Sparkles } from 'lucide-react';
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
import { PricingTemplate } from '@/lib/types';

export interface PricingTemplateModalProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  locationId: string;
  template?: PricingTemplate | null;
  initialData?: any;
  onSuccess?: () => void;
}

export function PricingTemplateModal({
  isOpen,
  onOpenChange,
  onClose,
  locationId,
  template,
  initialData,
  onSuccess,
}: PricingTemplateModalProps) {
  const activeTemplate = template || initialData;
  const isEditing = Boolean(activeTemplate);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [templateType, setTemplateType] = useState<'ACCOMMODATION' | 'SERVICE'>('ACCOMMODATION');
  const [name, setName] = useState('');
  const [weekdayPrice, setWeekdayPrice] = useState('3500');
  const [weekendPrice, setWeekendPrice] = useState('3500');
  const [capacityIncluded, setCapacityIncluded] = useState('2');
  const [extraGuestFee, setExtraGuestFee] = useState('500');

  const handleOpenChange = (open: boolean) => {
    onOpenChange?.(open);
    if (!open) {
      onClose?.();
    }
  };

  useEffect(() => {
    if (activeTemplate) {
      setName(activeTemplate.name || '');
      setWeekdayPrice(
        activeTemplate.pricePerNight != null ? String(activeTemplate.pricePerNight) : '3500'
      );
      setWeekendPrice(
        activeTemplate.weekendPrice != null
          ? String(activeTemplate.weekendPrice)
          : activeTemplate.pricePerNight != null
          ? String(activeTemplate.pricePerNight)
          : '3500'
      );
      setCapacityIncluded(
        activeTemplate.capacityIncluded != null ? String(activeTemplate.capacityIncluded) : '2'
      );
      setExtraGuestFee(
        activeTemplate.extraGuestFee != null ? String(activeTemplate.extraGuestFee) : '500'
      );
    } else {
      setName('');
      setWeekdayPrice('3500');
      setWeekendPrice('3500');
      setCapacityIncluded('2');
      setExtraGuestFee('500');
    }
  }, [activeTemplate, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Введіть назву шаблону тарифу');
      return;
    }

    const parsedWeekday = parseFloat(weekdayPrice);
    if (isNaN(parsedWeekday) || parsedWeekday < 0) {
      toast.error('Вкажіть коректну базову ціну на будні дні');
      return;
    }

    const parsedWeekend = weekendPrice ? parseFloat(weekendPrice) : parsedWeekday;
    const parsedCap = parseInt(capacityIncluded, 10) || 2;
    const parsedExtra = parseFloat(extraGuestFee) || 0;

    const payload = {
      name: name.trim(),
      pricePerNight: parsedWeekday,
      weekendPrice: parsedWeekend,
      capacityIncluded: parsedCap,
      extraGuestFee: parsedExtra,
    };

    try {
      setIsSubmitting(true);
      if (isEditing && activeTemplate) {
        await adminApi.updatePricingTemplate(activeTemplate.id, payload);
        toast.success('Шаблон тарифу успішно оновлено');
      } else {
        await adminApi.createPricingTemplate(locationId, payload);
        toast.success('Шаблон тарифу успішно створено');
      }
      onSuccess?.();
      handleOpenChange(false);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Помилка збереження шаблону';
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isAcc = templateType === 'ACCOMMODATION';

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[540px] rounded-2xl border border-[#1A1A1E]/15 bg-white p-6 shadow-xl">
        <DialogHeader>
          <div className="flex items-center space-x-2 text-[#1A1A1E]">
            <Layers className="h-5 w-5 text-[#C09A18]" />
            <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1E]">
              {isEditing ? 'Редагувати шаблон тарифу' : 'Новий шаблон тарифу'}
            </DialogTitle>
          </div>
          <DialogDescription className="text-xs text-[#1A1A1E]/60">
            Шаблон дозволяє централізовано керувати ставками буднів, вихідних та доплатами за гостей.
          </DialogDescription>
        </DialogHeader>

        {/* Type toggle */}
        <div className="grid grid-cols-2 gap-2 bg-[#ECECEE]/50 p-1 rounded-xl text-xs font-semibold border border-[#1A1A1E]/10">
          <button
            type="button"
            onClick={() => setTemplateType('ACCOMMODATION')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all cursor-pointer ${
              isAcc
                ? 'bg-[#1A1A1E] text-white shadow-xs'
                : 'text-[#1A1A1E]/60 hover:text-[#1A1A1E]'
            }`}
          >
            <Home size={14} className={isAcc ? 'text-[#C09A18]' : ''} />
            <span>Для проживання</span>
          </button>
          <button
            type="button"
            onClick={() => setTemplateType('SERVICE')}
            className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg transition-all cursor-pointer ${
              !isAcc
                ? 'bg-[#1A1A1E] text-white shadow-xs'
                : 'text-[#1A1A1E]/60 hover:text-[#1A1A1E]'
            }`}
          >
            <Sparkles size={14} className={!isAcc ? 'text-[#C09A18]' : ''} />
            <span>Для послуг</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div>
            <div className="flex items-center gap-1 mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
                Назва шаблону <span className="text-rose-500">*</span>
              </label>
              <FormFieldTooltip content="Зрозуміла назва для панелі керування (наприклад, «Стандартний котедж» або «Погодинний СПА-сеанс»)." />
            </div>
            <input
              type="text"
              required
              placeholder={isAcc ? 'напр. Стандартний котедж: 2 особи / 3500 грн' : 'напр. Сеанс у чані: 2 години / до 4 осіб'}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#1A1A1E]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1A1E] placeholder:text-[#1A1A1E]/30 focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center gap-1 mb-1">
                <label className="block text-xs font-bold text-[#1A1A1E]">
                  {isAcc ? 'Будні (Пн – Чт), ₴/доба' : 'Будні (Пн – Чт), ₴/сеанс'} <span className="text-rose-500">*</span>
                </label>
                <FormFieldTooltip content={isAcc ? 'Базова вартість оренди житла за одну добу з понеділка по четвер.' : 'Базова вартість послуги або сеансу у будні дні.'} />
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-[#1A1A1E]/40 text-sm">₴</span>
                <input
                  type="number"
                  required
                  min="0"
                  step="50"
                  value={weekdayPrice}
                  onChange={(e) => setWeekdayPrice(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[#1A1A1E]/15 bg-white pl-8 pr-3.5 py-2 text-sm text-[#1A1A1E] focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1 mb-1">
                <label className="block text-xs font-bold text-[#1A1A1E]">
                  {isAcc ? 'Вихідні (Пт – Нд), ₴/доба' : 'Вихідні (Пт – Нд), ₴/сеанс'}
                </label>
                <FormFieldTooltip content={isAcc ? 'Ціна за добу у пʼятницю, суботу та неділю. Якщо не вказано — діятиме ціна буднів.' : 'Ціна послуги у вихідні дні (Пт–Нд).'} />
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-[#1A1A1E]/40 text-sm">₴</span>
                <input
                  type="number"
                  min="0"
                  step="50"
                  placeholder={weekdayPrice || '3500'}
                  value={weekendPrice}
                  onChange={(e) => setWeekendPrice(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[#1A1A1E]/15 bg-white pl-8 pr-3.5 py-2 text-sm text-[#1A1A1E] focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all placeholder:text-[#1A1A1E]/30"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center gap-1 mb-1">
                <label className="block text-xs font-bold text-[#1A1A1E]">
                  {isAcc ? 'Включено гостей у тариф' : 'Включено осіб у сеанс'}
                </label>
                <FormFieldTooltip content={isAcc ? 'Кількість людей, чиє проживання покривається базовою ціною без доплат.' : 'Кількість людей, що можуть користуватися послугою без додаткових доплат.'} />
              </div>
              <div className="relative">
                <Users className="absolute left-3.5 top-2.5 h-4 w-4 text-[#1A1A1E]/40" />
                <input
                  type="number"
                  min="1"
                  max="50"
                  value={capacityIncluded}
                  onChange={(e) => setCapacityIncluded(e.target.value)}
                  className="tabular-nums w-full rounded-xl border border-[#1A1A1E]/15 bg-white pl-9 pr-3.5 py-2 text-sm text-[#1A1A1E] focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-1 mb-1">
                <label className="block text-xs font-bold text-[#1A1A1E]">
                  {isAcc ? 'Доплата за гостя (₴/доба)' : 'Доплата за гостя (₴/сеанс)'}
                </label>
                <FormFieldTooltip content={isAcc ? 'Сума, що автоматично додається за кожного гостя понад включену кількість за добу.' : 'Доплата за кожного додаткового відвідувача сеансу понад включену кількість.'} />
              </div>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-[#1A1A1E]/40 text-sm">₴</span>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={extraGuestFee}
                  onChange={(e) => setExtraGuestFee(e.target.value)}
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
              {isEditing ? 'Зберегти зміни' : 'Створити шаблон'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
