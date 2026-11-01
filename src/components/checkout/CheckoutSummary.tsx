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
    <Card className="border-2 border-stone-200 shadow-md">
      <CardContent className="p-6">
        <h3 className="text-lg font-bold text-stone-900 mb-4 pb-3 border-b border-stone-100">
          Деталі замовлення
        </h3>

        <div className="space-y-3 text-sm text-stone-700">
          <div>
            <span className="text-xs text-stone-500">Локація:</span>
            <p className="font-bold text-stone-900">
              {location?.name || 'Карпатський Релакс Глемпінг'}
            </p>
          </div>

          {accommodation && (
            <div>
              <span className="text-xs text-stone-500">Об’єкт:</span>
              <p className="font-semibold text-stone-800">{accommodation.name}</p>
            </div>
          )}

          {checkInDate && checkOutDate && (
            <div className="rounded-xl bg-stone-50 p-3 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-stone-500">Заїзд:</span>
                <span className="font-semibold">{checkInDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Виїзд:</span>
                <span className="font-semibold">{checkOutDate}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-stone-200">
                <span className="text-stone-500">Гостей:</span>
                <span className="font-semibold">{guestsCount}</span>
              </div>
            </div>
          )}

          {selectedAddons.length > 0 && (
            <div className="pt-2 border-t border-stone-100">
              <span className="text-xs font-semibold text-stone-600">Додаткові послуги:</span>
              <ul className="mt-1 space-y-1">
                {selectedAddons.map((item) => (
                  <li key={item.addon.serviceId} className="flex justify-between text-xs text-stone-600">
                    <span>{item.addon.name}</span>
                    <span>+{formatPrice(item.addon.price)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-4 border-t border-stone-200 flex items-baseline justify-between">
            <span className="font-bold text-stone-900">Загальна вартість:</span>
            <span className="text-2xl font-extrabold text-emerald-950">
              {formatPrice(totalPrice)}
            </span>
          </div>

          {bookingType === 'ONLINE_PAYMENT' && (
            <div className="rounded-xl bg-emerald-50 p-3 text-xs flex justify-between font-bold text-emerald-900">
              <span>До сплати зараз:</span>
              <span className="text-base text-emerald-800">{formatPrice(payNowAmount)}</span>
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-stone-500">
          <ShieldCheck className="h-4 w-4 text-emerald-700" />
          <span>Прямий захищений платіж через Monobank</span>
        </div>
      </CardContent>
    </Card>
  );
}
