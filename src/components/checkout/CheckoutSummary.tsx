'use client';

import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { formatPrice } from '@/lib/utils';
import { Location, Accommodation, BookingType } from '@/lib/types';
import { SelectedAddon } from '@/stores/bookingStore';

interface CheckoutSummaryProps {
  location?: Location | null;
  accommodation?: Accommodation | null;
  checkInDate?: string | null;
  checkOutDate?: string | null;
  guestsCount?: number;
  selectedAddons: SelectedAddon[];
  totalPrice: number;
  payNowAmount: number;
  bookingType: BookingType;
}

export function CheckoutSummary({
  location,
  accommodation,
  checkInDate,
  checkOutDate,
  guestsCount,
  selectedAddons,
  totalPrice,
  payNowAmount,
  bookingType,
}: CheckoutSummaryProps) {
  return (
    <Card className="border border-[#161618]/15 bg-white shadow-xl rounded-2xl overflow-hidden">
      <CardContent className="p-6">
        <h3 className="text-lg font-bold text-[#161618] mb-4 pb-3 border-b border-[#161618]/10">
          Деталі замовлення
        </h3>

        <div className="space-y-3 text-sm text-[#161618]">
          <div>
            <span className="text-xs text-[#161618]/50">Локація:</span>
            <p className="font-bold text-[#161618]">
              {location?.name || 'Обраний комплекс'}
            </p>
          </div>

          {accommodation && (
            <div>
              <span className="text-xs text-[#161618]/50">Об’єкт:</span>
              <p className="font-semibold text-[#161618]">{accommodation.name}</p>
            </div>
          )}

          {checkInDate && checkOutDate && (
            <div className="rounded-xl bg-stone-50 p-3 text-xs space-y-1 border border-[#161618]/5">
              <div className="flex justify-between">
                <span className="text-[#161618]/60">Заїзд:</span>
                <span className="font-semibold text-[#161618]">{checkInDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#161618]/60">Виїзд:</span>
                <span className="font-semibold text-[#161618]">{checkOutDate}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-[#161618]/10">
                <span className="text-[#161618]/60">Гостей:</span>
                <span className="font-semibold text-[#161618]">{guestsCount}</span>
              </div>
            </div>
          )}

          {selectedAddons.length > 0 && (
            <div className="pt-2 border-t border-[#161618]/10">
              <span className="text-xs font-semibold text-[#161618]/70">Додаткові послуги:</span>
              <ul className="mt-1 space-y-1">
                {selectedAddons.map((item) => (
                  <li key={item.addon.serviceId} className="flex justify-between text-xs text-[#161618]/80">
                    <span>{item.addon.name}</span>
                    <span>+{formatPrice(item.addon.price)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-4 border-t border-[#161618]/10 flex items-baseline justify-between">
            <span className="font-bold text-[#161618]">Загальна вартість:</span>
            <span className="text-2xl font-extrabold text-[#161618]">
              {formatPrice(totalPrice)}
            </span>
          </div>

          {bookingType === 'ONLINE_PAYMENT' && (
            <div className="rounded-xl bg-[#C09A18]/10 border border-[#C09A18]/20 p-3 text-xs flex justify-between font-bold text-[#161618]">
              <span>До сплати зараз:</span>
              <span className="text-base text-[#C09A18] font-extrabold">{formatPrice(payNowAmount)}</span>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#161618]/60">
          <ShieldCheck className="h-4 w-4 text-emerald-700" />
          <span>Прямий безпечний розрахунок із комплексом</span>
        </div>
      </CardContent>
    </Card>
  );
}
