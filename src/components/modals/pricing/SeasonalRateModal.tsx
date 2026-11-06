'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Calendar as CalendarIcon,
  Percent,
  Home,
  Loader2,
} from 'lucide-react';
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
import { Accommodation, PricingTemplate, Service } from '@/lib/types';

export interface SeasonalRateModalProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  locationId: string;
  accommodations?: Accommodation[];
  templates?: PricingTemplate[];
  services?: Service[];
  initialData?: any;
  onSuccess?: () => void;
}

export function SeasonalRateModal({
  isOpen,
  onOpenChange,
  onClose,
  locationId,
  accommodations = [],
  templates = [],
  services = [],
  initialData,
  onSuccess,
}: SeasonalRateModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [targetValue, setTargetValue] = useState('all');
  const [priceOverride, setPriceOverride] = useState('');
  const [weekendPriceOverride, setWeekendPriceOverride] = useState('');
  const [priceMultiplier, setPriceMultiplier] = useState('');
  const [minStayNights, setMinStayNights] = useState('1');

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
        setStartDate(initialData.startDate ? String(initialData.startDate).split('T')[0] : '');
        setEndDate(initialData.endDate ? String(initialData.endDate).split('T')[0] : '');
        if (initialData.accommodationId) {
          setTargetValue(`acc:${initialData.accommodationId}`);
        } else if (initialData.serviceId) {
          setTargetValue(`srv:${initialData.serviceId}`);
        } else if (initialData.templateId) {
          setTargetValue(`tpl:${initialData.templateId}`);
        } else {
          setTargetValue('all');
        }
        setPriceOverride(
          initialData.pricePerNight != null ? String(initialData.pricePerNight) : ''
        );
        setWeekendPriceOverride(
          initialData.weekendPrice != null ? String(initialData.weekendPrice) : ''
        );
        setPriceMultiplier('');
        setMinStayNights(
          initialData.minStayNights != null ? String(initialData.minStayNights) : '1'
        );
      } else {
        setName('');
        setStartDate('');
        setEndDate('');
        setTargetValue('all');
        setPriceOverride('');
        setWeekendPriceOverride('');
        setPriceMultiplier('');
        setMinStayNights('1');
      }
    }
  }, [isOpen, initialData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Вкажіть назву сезонного періоду');
      return;
    }

    if (!startDate || !endDate) {
      toast.error('Оберіть дату початку та завершення періоду');
      return;
    }

    if (new Date(startDate) > new Date(endDate)) {
      toast.error('Кінцева дата не може бути раніше за початкову');
      return;
    }

    const overrideNum = priceOverride ? parseFloat(priceOverride) : null;
    const multiplierNum = priceMultiplier ? parseFloat(priceMultiplier) : null;

    if (
      (overrideNum === null || isNaN(overrideNum)) &&
      (multiplierNum === null || isNaN(multiplierNum))
    ) {
      toast.error('Вкажіть фіксовану ціну або множник ціни');
      return;
    }

    let basePrice = 3500;
    let templateId: string | undefined;
    let accommodationId: string | undefined;
    let serviceId: string | undefined;

    if (targetValue.startsWith('acc:')) {
      accommodationId = targetValue.replace('acc:', '');
      const foundAcc = accommodations.find((a) => a.id === accommodationId);
      if (foundAcc?.pricePerNight) basePrice = Number(foundAcc.pricePerNight);
    } else if (targetValue.startsWith('srv:')) {
      serviceId = targetValue.replace('srv:', '');
      const foundSrv = services.find((s) => s.id === serviceId);
      if (foundSrv?.price) basePrice = Number(foundSrv.price);
    } else if (targetValue.startsWith('tpl:')) {
      templateId = targetValue.replace('tpl:', '');
      const foundTpl = templates.find((t) => t.id === templateId);
      if (foundTpl?.pricePerNight) basePrice = Number(foundTpl.pricePerNight);
    } else {
      templateId = templates[0]?.id;
      if (templates[0]?.pricePerNight) basePrice = Number(templates[0].pricePerNight);
    }

    const computedPricePerNight =
      overrideNum != null && !isNaN(overrideNum)
        ? overrideNum
        : Math.round(basePrice * (multiplierNum || 1));

    const computedWeekendPrice = weekendPriceOverride
      ? parseFloat(weekendPriceOverride)
      : computedPricePerNight;

    const payload: any = {
      name: name.trim(),
      startDate,
      endDate,
      pricePerNight: computedPricePerNight,
      weekendPrice: computedWeekendPrice,
      minStayNights: parseInt(minStayNights, 10) || 1,
      ...(templateId ? { templateId } : {}),
      ...(accommodationId ? { accommodationId } : {}),
      ...(serviceId ? { serviceId } : {}),
    };

    try {
      setIsSubmitting(true);
      await adminApi.createSeasonalRate(locationId, payload);
      toast.success('Сезонний тариф успішно збережено');
      onSuccess?.();
      handleOpenChange(false);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || err?.message || 'Помилка створення сезонного тарифу';
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[520px] rounded-2xl border border-[#1A1A1E]/15 bg-white p-6 shadow-xl">
        <DialogHeader>
          <div className="flex items-center space-x-2 text-[#1A1A1E]">
            <CalendarIcon className="h-5 w-5 text-[#C09A18]" />
            <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1E]">Сезонний або святковий тариф</DialogTitle>
          </div>
          <DialogDescription className="text-xs text-[#1A1A1E]/60">
            Встановіть спеціальні ціни на свята, вихідні або високий сезон для всіх чи обраних обʼєктів.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          <div>
            <div className="flex items-center gap-1 mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
                Назва періоду <span className="text-rose-500">*</span>
              </label>
              <FormFieldTooltip content="Зрозуміла назва спеціального періоду (наприклад, «Новорічні свята 2026» або «Оксамитовий сезон»)." />
            </div>
            <input
              type="text"
              required
              placeholder="напр. Новорічні свята / Літній сезон"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#1A1A1E]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1A1E] placeholder:text-[#1A1A1E]/30 focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
            />
          </div>

          <div>
            <div className="flex items-center gap-1 mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
                Застосувати до обʼєкта
              </label>
              <FormFieldTooltip content="Оберіть конкретне помешкання, послугу або весь комплекс для дії сезонного тарифу." />
            </div>
            <div className="relative">
              <Home className="absolute left-3.5 top-3 h-4 w-4 text-[#1A1A1E]/40 pointer-events-none" />
              <select
                value={targetValue}
                onChange={(e) => setTargetValue(e.target.value)}
                className="w-full rounded-xl border border-[#1A1A1E]/15 bg-white pl-10 pr-3.5 py-2.5 text-sm text-[#1A1A1E] focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all cursor-pointer"
              >
                <option value="all">Усі помешкання комплексу (загальний тариф)</option>
                {templates.length > 0 && (
                  <optgroup label="Шаблони тарифів">
                    {templates.map((tpl) => (
                      <option key={tpl.id} value={`tpl:${tpl.id}`}>
                        📋 {tpl.name} ({tpl.pricePerNight} ₴)
                      </option>
                    ))}
                  </optgroup>
                )}
                {accommodations.length > 0 && (
                  <optgroup label="Окремі помешкання">
                    {accommodations.map((acc) => (
                      <option key={acc.id} value={`acc:${acc.id}`}>
                        🏠 {acc.name} ({acc.pricePerNight} ₴/доба)
                      </option>
                    ))}
                  </optgroup>
                )}
                {services.length > 0 && (
                  <optgroup label="Окремі послуги">
                    {services.map((srv) => (
                      <option key={srv.id} value={`srv:${srv.id}`}>
                        ♨️ {srv.name} ({srv.price || srv.basePrice} ₴)
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center gap-1 mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Початок періоду <span className="text-rose-500">*</span>
                </label>
                <FormFieldTooltip content="Дата, з якої починає діяти спеціальний тариф (включно)." />
              </div>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none transition-all"
              />
            </div>
            <div>
              <div className="flex items-center gap-1 mb-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Кінець періоду <span className="text-rose-500">*</span>
                </label>
                <FormFieldTooltip content="Остання дата дії спеціального тарифу (включно)." />
              </div>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="tabular-nums w-full rounded-xl border border-stone-200 bg-stone-50/50 px-3.5 py-2 text-sm text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="rounded-xl border border-stone-200/80 bg-stone-50/40 p-3.5 space-y-3">
            <span className="block text-xs font-semibold text-stone-700">
              Варіанти коригування вартості (вкажіть ціну або множник):
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="flex items-center gap-1 mb-1">
                  <label className="block text-xs font-medium text-stone-600">
                    Фіксована ціна за ніч, ₴
                  </label>
                  <FormFieldTooltip content="Точна фіксована сума за добу в цей сезонний період." />
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-2 text-stone-400 text-sm">₴</span>
                  <input
                    type="number"
                    min="0"
                    step="50"
                    placeholder="напр. 4500"
                    value={priceOverride}
                    onChange={(e) => setPriceOverride(e.target.value)}
                    className="tabular-nums w-full rounded-lg border border-stone-200 bg-white pl-8 pr-3 py-2 text-sm text-stone-900 focus:border-stone-400 focus:outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1 mb-1">
                  <label className="block text-xs font-medium text-stone-600">
                    Або множник ціни
                  </label>
                  <FormFieldTooltip content="Коефіцієнт від базової ціни (наприклад, 1.30 для збільшення на +30%)." />
                </div>
                <div className="relative">
                  <Percent className="absolute left-3 top-2.5 h-4 w-4 text-stone-400" />
                  <input
                    type="number"
                    min="0.1"
                    step="0.05"
                    placeholder="напр. 1.25 (+25%)"
                    value={priceMultiplier}
                    onChange={(e) => setPriceMultiplier(e.target.value)}
                    className="tabular-nums w-full rounded-lg border border-stone-200 bg-white pl-9 pr-3 py-2 text-sm text-stone-900 focus:border-stone-400 focus:outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <div className="flex items-center gap-1 mb-1">
                  <label className="block text-xs font-medium text-stone-600">
                    Ціна у вихідні (Пт–Нд), ₴
                  </label>
                  <FormFieldTooltip content="Окрема ціна для вихідних днів у цей святковий період." />
                </div>
                <input
                  type="number"
                  min="0"
                  step="50"
                  placeholder="За замовчуванням як будні"
                  value={weekendPriceOverride}
                  onChange={(e) => setWeekendPriceOverride(e.target.value)}
                  className="tabular-nums w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
                />
              </div>
              <div>
                <div className="flex items-center gap-1 mb-1">
                  <label className="block text-xs font-medium text-stone-600">
                    Мін. кількість ночей
                  </label>
                  <FormFieldTooltip content="Мінімальна тривалість заїзду для цього святкового періоду (наприклад, від 3 ночей на Новий Рік)." />
                </div>
                <input
                  type="number"
                  min="1"
                  max="14"
                  value={minStayNights}
                  onChange={(e) => setMinStayNights(e.target.value)}
                  className="tabular-nums w-full rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-400 focus:outline-none"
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
              Зберегти сезонний тариф
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
