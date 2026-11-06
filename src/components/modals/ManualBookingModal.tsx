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
import type { Accommodation, Service, CreateManualOrderDto } from '@/lib/types';
import { toast } from 'sonner';
import { PlusCircle, Home, Sparkles, User, Calendar, CreditCard, Loader2 } from 'lucide-react';

interface ManualBookingModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  locationId: string;
  accommodations?: Accommodation[];
  services?: Service[];
  onSuccess?: () => void;
}

export function ManualBookingModal({
  isOpen,
  onOpenChange,
  locationId,
  accommodations = [],
  services = [],
  onSuccess,
}: ManualBookingModalProps) {
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('+380');
  const [guestEmail, setGuestEmail] = useState('');
  const [notes, setNotes] = useState('');

  const [selectedAccommodationId, setSelectedAccommodationId] = useState<string>('');
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [guestCount, setGuestCount] = useState('2');

  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [serviceDate, setServiceDate] = useState('');
  const [serviceTime, setServiceTime] = useState('18:00');

  const [totalPrice, setTotalPrice] = useState<string>('5000');
  const [paymentOption, setPaymentOption] = useState<'PAID_CASH' | 'UNPAID_CONFIRMED' | 'PENDING'>(
    'PAID_CASH'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const todayStr = today.toISOString().split('T')[0];
      const tomorrowStr = tomorrow.toISOString().split('T')[0];

      setCheckInDate(todayStr);
      setCheckOutDate(tomorrowStr);
      setServiceDate(todayStr);

      if (accommodations.length > 0 && !selectedAccommodationId) {
        setSelectedAccommodationId(accommodations[0].id);
        const basePrice = accommodations[0].pricePerNight || 5000;
        setTotalPrice(String(basePrice));
      }
    }
  }, [isOpen, accommodations]);

  const handleAccommodationChange = (accId: string) => {
    setSelectedAccommodationId(accId);
    const acc = accommodations.find((a) => a.id === accId);
    if (acc?.pricePerNight) {
      setTotalPrice(String(acc.pricePerNight));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) {
      toast.error("Вкажіть ім'я гостя");
      return;
    }
    if (!guestPhone.trim() || guestPhone.length < 10) {
      toast.error('Вкажіть коректний телефон гостя');
      return;
    }
    if (!selectedAccommodationId && !selectedServiceId) {
      toast.error('Оберіть будиночок або послугу');
      return;
    }

    setIsSubmitting(true);
    try {
      let status: 'CONFIRMED' | 'PENDING_CONFIRMATION' = 'CONFIRMED';
      let paymentStatus: 'PAID' | 'UNPAID' = 'PAID';

      if (paymentOption === 'PAID_CASH') {
        status = 'CONFIRMED';
        paymentStatus = 'PAID';
      } else if (paymentOption === 'UNPAID_CONFIRMED') {
        status = 'CONFIRMED';
        paymentStatus = 'UNPAID';
      } else {
        status = 'PENDING_CONFIRMATION';
        paymentStatus = 'UNPAID';
      }

      const payload: CreateManualOrderDto = {
        guestName: guestName.trim(),
        guestPhone: guestPhone.trim(),
        guestEmail: guestEmail.trim() || undefined,
        notes: notes.trim() || undefined,
        totalPrice: Number(totalPrice) || 0,
        status,
        paymentStatus,
        ...(selectedAccommodationId
          ? {
              accommodationId: selectedAccommodationId,
              checkInDate,
              checkOutDate,
              guestCount: Number(guestCount) || 2,
            }
          : {}),
        ...(selectedServiceId
          ? {
              serviceId: selectedServiceId,
              serviceDate,
              serviceTime,
            }
          : {}),
      };

      await adminApi.createManualOrder(locationId, payload);
      toast.success('Бронювання успішно внесено в систему!');
      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Помилка створення бронювання';
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[580px] max-h-[90vh] overflow-y-auto rounded-3xl p-6 sm:p-7 bg-white">
        <DialogHeader className="space-y-1.5 pb-4 border-b border-[#1A1A1E]/10">
          <DialogTitle className="text-xl font-bold flex items-center gap-2.5 text-[#1A1A1E]">
            <div className="w-9 h-9 rounded-xl bg-[#1A1A1E] text-[#C09A18] flex items-center justify-center">
              <PlusCircle className="w-5 h-5" />
            </div>
            <span>Створити бронювання вручну</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-stone-500">
            Внесіть бронь для гостя з телефону або соцмереж. Слот буде зафіксовано в календарі.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-3">
          {/* 1. Guest Information */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#C09A18]" />
              Контакти гостя
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Ім'я гостя *
                </label>
                <Input
                  required
                  placeholder="Олександр Шевченко"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Телефон *
                </label>
                <Input
                  required
                  placeholder="+380..."
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Email (необов'язково)
                </label>
                <Input
                  type="email"
                  placeholder="guest@gmail.com"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Примітка / коментар
                </label>
                <Input
                  placeholder="Дзвінок з Viber, потрібен чан о 19:00"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* 2. Accommodation Selection */}
          <div className="space-y-3 pt-3 border-t border-[#1A1A1E]/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5 text-[#C09A18]" />
              Проживання (Котедж / будиночок)
            </h3>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Оберіть житло
              </label>
              <select
                value={selectedAccommodationId}
                onChange={(e) => handleAccommodationChange(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#C09A18]"
              >
                <option value="">— Без проживання (суто послуга) —</option>
                {accommodations.map((acc) => (
                  <option key={acc.id} value={acc.id}>
                    {acc.name} ({acc.pricePerNight ? `${acc.pricePerNight} ₴/доба` : 'Ціна не вказана'})
                  </option>
                ))}
              </select>
            </div>

            {selectedAccommodationId && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Дата заїзду
                  </label>
                  <Input
                    type="date"
                    required
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Дата виїзду
                  </label>
                  <Input
                    type="date"
                    required
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Кількість гостей
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="20"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 3. Optional Service Addon */}
          <div className="space-y-3 pt-3 border-t border-[#1A1A1E]/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C09A18]" />
              Додаткова послуга / Спа
            </h3>

            <div>
              <select
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#C09A18]"
              >
                <option value="">— Не додавати послугу —</option>
                {services.map((svc) => (
                  <option key={svc.id} value={svc.id}>
                    {svc.name} ({svc.basePrice ? `${svc.basePrice} ₴` : 'Ціна за домовленістю'})
                  </option>
                ))}
              </select>
            </div>

            {selectedServiceId && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Дата послуги
                  </label>
                  <Input
                    type="date"
                    value={serviceDate}
                    onChange={(e) => setServiceDate(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">
                    Час початку
                  </label>
                  <Input
                    type="time"
                    value={serviceTime}
                    onChange={(e) => setServiceTime(e.target.value)}
                  />
                </div>
              </div>
            )}
          </div>

          {/* 4. Pricing & Payment Options */}
          <div className="space-y-3 pt-3 border-t border-[#1A1A1E]/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5 text-[#C09A18]" />
              Сума та статус оплати
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Загальна сума (₴) *
                </label>
                <Input
                  type="number"
                  required
                  min="0"
                  value={totalPrice}
                  onChange={(e) => setTotalPrice(e.target.value)}
                  className="font-bold text-base"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Статус розрахунку
                </label>
                <select
                  value={paymentOption}
                  onChange={(e) => setPaymentOption(e.target.value as any)}
                  className="w-full h-10 px-3 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#C09A18]"
                >
                  <option value="PAID_CASH">Сплачено (Готівка / IBAN)</option>
                  <option value="UNPAID_CONFIRMED">Підтверджено (Оплата на місці)</option>
                  <option value="PENDING">Очікує оплати / підтвердження</option>
                </select>
              </div>
            </div>
          </div>

          <DialogFooter className="pt-4 border-t border-[#1A1A1E]/10 flex flex-col sm:flex-row gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="rounded-xl border-[#1A1A1E]/15 cursor-pointer"
            >
              Скасувати
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#1A1A1E] text-white hover:bg-black rounded-xl font-bold gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-[#C09A18]" />
                  <span>Створення...</span>
                </>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4 text-[#C09A18]" />
                  <span>Створити бронь</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
