'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  CalendarOff,
  Home,
  Flame,
  Building,
  Loader2,
  Clock,
  FileText,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { adminApi } from '@/lib/api/admin';
import { Accommodation, Service, CreateBlackoutDateDto } from '@/lib/types';

export interface CreateBlackoutModalProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  locationId: string;
  accommodations?: Accommodation[];
  services?: Service[];
  defaultTargetType?: 'accommodation' | 'service' | 'location';
  defaultTargetId?: string;
  defaultStartTime?: string;
  defaultEndTime?: string;
  onSuccess?: () => void;
}

const REASON_PRESETS = [
  'Бронювання по телефону',
  'Технічне обслуговування',
  'Ремонтні роботи',
  'Санітарний день / прибирання',
  'Особисті потреби власника',
];

export function CreateBlackoutModal({
  isOpen,
  onOpenChange,
  onClose,
  locationId,
  accommodations = [],
  services = [],
  defaultTargetType = 'accommodation',
  defaultTargetId = '',
  defaultStartTime = '',
  defaultEndTime = '',
  onSuccess,
}: CreateBlackoutModalProps) {
  const handleClose = (open: boolean) => {
    onOpenChange?.(open);
    if (!open) onClose?.();
  };
  const [targetType, setTargetType] = useState<'accommodation' | 'service' | 'location'>(
    defaultTargetType
  );
  const [targetId, setTargetId] = useState<string>(defaultTargetId);
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [reason, setReason] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Initialize and reset values when modal opens
  useEffect(() => {
    if (isOpen) {
      setTargetType(defaultTargetType);

      if (defaultTargetId) {
        setTargetId(defaultTargetId);
      } else if (defaultTargetType === 'accommodation' && accommodations.length > 0) {
        setTargetId(accommodations[0].id);
      } else if (defaultTargetType === 'service' && services.length > 0) {
        setTargetId(services[0].id);
      } else {
        setTargetId('');
      }

      const now = new Date();
      const defaultStart = defaultStartTime
        ? formatDateTimeForInput(defaultStartTime)
        : formatDateTimeForInput(now.toISOString());

      const nextDay = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const defaultEnd = defaultEndTime
        ? formatDateTimeForInput(defaultEndTime)
        : formatDateTimeForInput(nextDay.toISOString());

      setStartDate(defaultStart);
      setEndDate(defaultEnd);
      setReason('');
    }
  }, [
    isOpen,
    defaultTargetType,
    defaultTargetId,
    defaultStartTime,
    defaultEndTime,
    accommodations,
    services,
  ]);

  // Handle target type toggle
  const handleTargetTypeChange = (type: 'accommodation' | 'service' | 'location') => {
    setTargetType(type);
    if (type === 'accommodation') {
      setTargetId(accommodations[0]?.id || '');
    } else if (type === 'service') {
      setTargetId(services[0]?.id || '');
    } else {
      setTargetId('');
    }
  };

  function formatDateTimeForInput(dateStr: string): string {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return '';
      const pad = (n: number) => String(n).padStart(2, '0');
      const year = date.getFullYear();
      const month = pad(date.getMonth() + 1);
      const day = pad(date.getDate());
      const hours = pad(date.getHours());
      const minutes = pad(date.getMinutes());
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    } catch {
      return '';
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reason.trim()) {
      toast.error('Будь ласка, вкажіть причину блокування');
      return;
    }

    if (!startDate || !endDate) {
      toast.error('Будь ласка, вкажіть період початку та завершення');
      return;
    }

    const startObj = new Date(startDate);
    const endObj = new Date(endDate);

    if (endObj <= startObj) {
      toast.error('Час завершення має бути пізнішим за час початку');
      return;
    }

    if (targetType === 'accommodation' && !targetId) {
      toast.error('Будь ласка, оберіть будиночок');
      return;
    }

    if (targetType === 'service' && !targetId) {
      toast.error('Будь ласка, оберіть послугу');
      return;
    }

    setIsSubmitting(true);

    try {
      const dto: CreateBlackoutDateDto = {
        reason: reason.trim(),
        startDate: startObj.toISOString(),
        endDate: endObj.toISOString(),
        ...(targetType === 'accommodation' && { accommodationId: targetId }),
        ...(targetType === 'service' && { serviceId: targetId }),
      };

      await adminApi.createBlackoutDate(locationId, dto);
      toast.success('Період успішно заблоковано');
      onSuccess?.();
      handleClose(false);
    } catch (err: any) {
      const errorMsg =
        err?.response?.data?.message || 'Не вдалося заблокувати дати. Спробуйте ще раз.';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-lg sm:max-w-xl rounded-2xl border border-[#1A1A1E]/15 bg-white p-6 shadow-xl">
        <DialogHeader>
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C09A18]/15 text-[#8F7210]">
              <CalendarOff className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1E]">Заблокувати період (Блекаут)</DialogTitle>
              <DialogDescription className="mt-0.5 text-xs text-[#1A1A1E]/60">
                Закрийте доступ до дат для ремонту, сервісу або бронювання по телефону
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
          {/* Target Type Selector */}
          <div>
            <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
              Об&apos;єкт блокування
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => handleTargetTypeChange('accommodation')}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition-all cursor-pointer ${
                  targetType === 'accommodation'
                    ? 'border-[#C09A18] bg-[#C09A18]/15 text-[#1A1A1E] shadow-xs ring-1 ring-[#C09A18]'
                    : 'border-[#1A1A1E]/15 bg-white text-[#1A1A1E]/70 hover:border-[#1A1A1E]/30 hover:bg-[#ECECEE]/40'
                }`}
              >
                <Home className="h-4 w-4" />
                <span>Будиночок</span>
              </button>

              <button
                type="button"
                onClick={() => handleTargetTypeChange('service')}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition-all cursor-pointer ${
                  targetType === 'service'
                    ? 'border-[#C09A18] bg-[#C09A18]/15 text-[#1A1A1E] shadow-xs ring-1 ring-[#C09A18]'
                    : 'border-[#1A1A1E]/15 bg-white text-[#1A1A1E]/70 hover:border-[#1A1A1E]/30 hover:bg-[#ECECEE]/40'
                }`}
              >
                <Flame className="h-4 w-4" />
                <span>Послуга / Чан</span>
              </button>

              <button
                type="button"
                onClick={() => handleTargetTypeChange('location')}
                className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 text-xs font-semibold transition-all cursor-pointer ${
                  targetType === 'location'
                    ? 'border-[#C09A18] bg-[#C09A18]/15 text-[#1A1A1E] shadow-xs ring-1 ring-[#C09A18]'
                    : 'border-[#1A1A1E]/15 bg-white text-[#1A1A1E]/70 hover:border-[#1A1A1E]/30 hover:bg-[#ECECEE]/40'
                }`}
              >
                <Building className="h-4 w-4" />
                <span>Весь комплекс</span>
              </button>
            </div>
          </div>

          {/* Sub-item Selector */}
          {targetType === 'accommodation' && (
            <div>
              <label
                htmlFor="accommodation-select"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600"
              >
                Оберіть будиночок
              </label>
              <select
                id="accommodation-select"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                required
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 shadow-xs transition-colors focus:border-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-200"
              >
                {accommodations.length === 0 ? (
                  <option value="" disabled>
                    Немає доступних будиночків
                  </option>
                ) : (
                  accommodations.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          )}

          {targetType === 'service' && (
            <div>
              <label
                htmlFor="service-select"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-600"
              >
                Оберіть послугу
              </label>
              <select
                id="service-select"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                required
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 shadow-xs transition-colors focus:border-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-200"
              >
                {services.length === 0 ? (
                  <option value="" disabled>
                    Немає доступних послуг
                  </option>
                ) : (
                  services.map((srv) => (
                    <option key={srv.id} value={srv.id}>
                      {srv.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          )}

          {targetType === 'location' && (
            <div className="rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-800">
              Блокування всього комплексу закриє можливість онлайн-бронювання для всіх
              будиночків та послуг на обраний проміжок часу.
            </div>
          )}

          {/* Time Range Pickers */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="blackout-start"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-600"
              >
                <Clock className="h-3.5 w-3.5 text-stone-500" />
                Початок
              </label>
              <input
                id="blackout-start"
                type="datetime-local"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                required
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 shadow-xs transition-colors focus:border-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-200"
              />
            </div>

            <div>
              <label
                htmlFor="blackout-end"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-600"
              >
                <Clock className="h-3.5 w-3.5 text-stone-500" />
                Кінець
              </label>
              <input
                id="blackout-end"
                type="datetime-local"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                required
                className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 shadow-xs transition-colors focus:border-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-200"
              />
            </div>
          </div>

          {/* Reason & Presets */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="blackout-reason"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-600"
              >
                <FileText className="h-3.5 w-3.5 text-stone-500" />
                Причина блокування
              </label>
            </div>

            <input
              id="blackout-reason"
              type="text"
              placeholder="наприклад: Бронювання по телефону або Ремонт тераси"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              className="w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm text-stone-900 shadow-xs transition-colors focus:border-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-200"
            />

            {/* Quick Presets */}
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {REASON_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setReason(preset)}
                  className={`rounded-lg border px-2.5 py-1 text-xs transition-colors ${
                    reason === preset
                      ? 'border-stone-400 bg-stone-100 text-stone-900'
                      : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:bg-stone-50'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <DialogFooter className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleClose(false)}
              className="inline-flex w-full items-center justify-center rounded-xl border border-[#1A1A1E]/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#1A1A1E] shadow-xs transition-colors hover:bg-[#ECECEE]/50 disabled:opacity-50 sm:w-auto cursor-pointer"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1A1A1E] hover:bg-[#2D2A26] px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-all active:scale-[0.98] disabled:opacity-50 sm:w-auto cursor-pointer"
            >
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin text-white" />}
              {isSubmitting ? 'Збереження...' : 'Заблокувати період'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CreateBlackoutModal;