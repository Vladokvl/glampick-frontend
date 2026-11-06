'use client';

import React, { useState, useEffect } from 'react';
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
import { adminApi } from '@/lib/api/admin';
import type { Service } from '@/lib/types';
import { toast } from 'sonner';
import { PlusCircle, Clock, Users } from 'lucide-react';

interface AddServiceItemModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  orderId?: string;
  availableServices?: Service[];
  onAddItem?: (name: string, price: number) => void;
  onSuccess?: () => void;
}

export function AddServiceItemModal({
  isOpen,
  onOpenChange,
  orderId,
  availableServices = [],
  onAddItem,
  onSuccess,
}: AddServiceItemModalProps) {
  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [customName, setCustomName] = useState('');
  const [customPrice, setCustomPrice] = useState('1800');
  const [guestCount, setGuestCount] = useState('2');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const now = new Date();
      now.setMinutes(0, 0, 0);
      now.setHours(now.getHours() + 1);
      const startIso = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      const end = new Date(now.getTime() + 2 * 60 * 60 * 1000);
      const endIso = new Date(end.getTime() - end.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      setStartTime(startIso);
      setEndTime(endIso);

      if (availableServices.length > 0 && !selectedServiceId) {
        const first = availableServices[0];
        setSelectedServiceId(first.id);
        setCustomPrice(String(first.basePrice));
      }
    }
  }, [isOpen, availableServices, selectedServiceId]);

  const handleServiceSelect = (id: string) => {
    setSelectedServiceId(id);
    const found = availableServices.find((s) => s.id === id);
    if (found) {
      setCustomPrice(String(found.basePrice));
      if (startTime && found.durationMinutes) {
        const start = new Date(startTime);
        const end = new Date(start.getTime() + found.durationMinutes * 60000);
        const endIso = new Date(end.getTime() - end.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
        setEndTime(endIso);
      }
    }
  };

  const handleStartTimeChange = (newStartTime: string) => {
    setStartTime(newStartTime);
    const found = availableServices.find((s) => s.id === selectedServiceId);
    const duration = found?.durationMinutes || 120;
    if (newStartTime) {
      const start = new Date(newStartTime);
      if (!isNaN(start.getTime())) {
        const end = new Date(start.getTime() + duration * 60000);
        const endIso = new Date(end.getTime() - end.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
        setEndTime(endIso);
      }
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId) return;

    const priceNum = Number(customPrice) || 0;
    const selectedService = availableServices.find((s) => s.id === selectedServiceId);

    setIsSubmitting(true);
    try {
      if (selectedServiceId && startTime && endTime) {
        await adminApi.addOrderItem(orderId, {
          serviceId: selectedServiceId,
          startTime: new Date(startTime).toISOString(),
          endTime: new Date(endTime).toISOString(),
          customPrice: priceNum,
          guestCount: Number(guestCount) || 2,
        });
        toast.success(`Послугу «${selectedService?.name || 'Додаткова послуга'}» додано до чеку`);
        onSuccess?.();
        onOpenChange(false);
        return;
      }

      if (onAddItem) {
        const label = selectedService?.name || customName.trim() || 'Додаткова послуга';
        onAddItem(label, priceNum);
        toast.success(`Додано «${label}» (+${priceNum.toLocaleString('uk-UA')} ₴)`);
        onSuccess?.();
        onOpenChange(false);
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Не вдалося додати послугу до замовлення. Перевірте вільний час.';
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl border border-[#1A1A1E]/15 bg-white p-6 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold tracking-tight text-[#1A1A1E] flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-[#C09A18]" />
            <span>Додати послугу до замовлення #{orderId?.slice(0, 8)}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-[#1A1A1E]/60">
            Додайте чан, сауну, трансфер або сніданок до поточного рахунку гостя з перевіркою слоту.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleConfirm} className="space-y-4 py-2">
          {availableServices.length > 0 ? (
            <div>
              <label className="block text-xs font-semibold text-[#1A1A1E] mb-1.5">
                Оберіть послугу комплексу
              </label>
              <select
                value={selectedServiceId}
                onChange={(e) => handleServiceSelect(e.target.value)}
                className="w-full rounded-xl border border-[#1A1A1E]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1A1E] focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all cursor-pointer"
              >
                {availableServices.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.name} — {Number(srv.basePrice).toLocaleString('uk-UA')} ₴
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Назва послуги
              </label>
              <Input
                placeholder="Вечірній чан на травах / Дубові віники"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-stone-400" />
                <span>Початок сеансу</span>
              </label>
              <Input
                type="datetime-local"
                value={startTime}
                onChange={(e) => handleStartTimeChange(e.target.value)}
                className="text-xs tabular-nums"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-stone-400" />
                <span>Завершення</span>
              </label>
              <Input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="text-xs tabular-nums"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Спеціальна ціна (₴)
              </label>
              <Input
                type="number"
                min={0}
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                className="tabular-nums font-semibold"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5 flex items-center gap-1">
                <Users className="h-3.5 w-3.5 text-stone-400" />
                <span>Кількість гостей</span>
              </label>
              <Input
                type="number"
                min={1}
                max={20}
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                className="tabular-nums"
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Скасувати
            </Button>
            <Button type="submit" variant="ochre" disabled={isSubmitting}>
              {isSubmitting ? 'Додавання...' : 'Додати до рахунку'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export default AddServiceItemModal;
