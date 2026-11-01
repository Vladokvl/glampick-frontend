'use client';

import React from 'react';
import { ArrowRight, ShieldCheck, Calendar } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import { Accommodation, Location, PricingCalculationResponse } from '@/lib/types';
import { SelectedAddon } from '@/stores/bookingStore';

interface PricingSummaryCardProps {
  acc: Accommodation;
  location?: Location | null;
  checkInDate: string | null;
  checkOutDate: string | null;
  pricingData: PricingCalculationResponse | null;
  selectedAddons: SelectedAddon[];
  addonsTotal: number;
  finalOrderTotal: number;
  depositPercent: number;
  finalDepositAmount: number;
  onProceed: () => void;
}

export function PricingSummaryCard({
  acc,
  location,
  checkInDate,
  checkOutDate,
  pricingData,
  selectedAddons,
  addonsTotal,
  finalOrderTotal,
  depositPercent,
  finalDepositAmount,
  onProceed,
}: PricingSummaryCardProps) {
  return (
    <Card className="border-2 border-stone-200 shadow-lg">
      <CardContent className="p-6">
        <h3 className="text-lg font-bold text-stone-900 mb-4 pb-3 border-b border-stone-100">
          Розрахунок вартості
        </h3>

        {/* Selected Dates Display */}
        <div className="mb-4 rounded-xl bg-stone-50 p-3 text-xs text-stone-700 space-y-1.5">
          <div className="flex justify-between">
            <span className="text-stone-500">Заїзд:</span>
            <span className="font-semibold text-stone-900">
              {checkInDate ? `${checkInDate} (з ${acc.checkInTime})` : 'Оберіть у календарі'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-500">Виїзд:</span>
            <span className="font-semibold text-stone-900">
              {checkOutDate ? `${checkOutDate} (до ${acc.checkOutTime})` : 'Оберіть у календарі'}
            </span>
          </div>
          {pricingData && (
            <div className="flex justify-between pt-1 border-t border-stone-200 font-medium">
              <span>Тривалість:</span>
              <span className="text-emerald-800 font-bold">{pricingData.nightsCount} ночей</span>
            </div>
          )}
        </div>

        {/* Price Details */}
        {checkInDate && checkOutDate ? (
          <div className="space-y-2 text-sm text-stone-700 py-3 border-y border-stone-100">
            <div className="flex justify-between">
              <span>Проживання ({pricingData?.nightsCount || 1} ночей):</span>
              <span className="font-medium">
                {formatPrice(pricingData?.basePriceTotal || acc.pricePerNight)}
              </span>
            </div>

            {pricingData?.extraGuestsFee ? (
              <div className="flex justify-between text-xs text-stone-600">
                <span>Доплата за додаткових гостей:</span>
                <span>+{formatPrice(pricingData.extraGuestsFee)}</span>
              </div>
            ) : null}

            {selectedAddons.length > 0 && (
              <div className="pt-2 border-t border-dashed border-stone-200 space-y-1">
                <div className="flex justify-between font-medium text-emerald-900">
                  <span>Релакс-послуги (аддони):</span>
                  <span>+{formatPrice(addonsTotal)}</span>
                </div>
                {selectedAddons.map((item) => {
                  const daysCount = item.selectedDates?.length || 1;
                  let itemTotal = item.addon.price * daysCount;
                  if (item.selectedOptionIds?.length) {
                    item.addon.options.forEach((opt) => {
                      if (item.selectedOptionIds.includes(opt.id)) itemTotal += opt.price;
                    });
                  }
                  return (
                    <div key={item.addon.serviceId} className="flex justify-between text-xs text-stone-600 pl-2">
                      <span>
                        • {item.addon.name}
                        {daysCount > 1 ? ` (${daysCount} дні)` : ''}
                        {item.readyTime ? ` на ${item.readyTime}` : ''}
                      </span>
                      <span className="font-medium text-stone-800">+{formatPrice(itemTotal)}</span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Total Amount */}
            <div className="pt-3 border-t border-stone-200 flex items-baseline justify-between">
              <span className="text-base font-bold text-stone-900">Загальна сума:</span>
              <span className="text-2xl font-extrabold text-emerald-900">
                {formatPrice(finalOrderTotal)}
              </span>
            </div>

            {/* Deposit Option */}
            {location?.allowDeposit && (
              <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
                <div className="flex justify-between font-bold">
                  <span>Завдаток для бронювання ({depositPercent}%):</span>
                  <span className="text-sm text-emerald-800">{formatPrice(finalDepositAmount)}</span>
                </div>
                <p className="mt-1 text-[11px] text-emerald-700">
                  Решту можна оплатити при заселенні хосту.
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="py-8 text-center text-xs text-stone-400">
            <Calendar className="mx-auto h-8 w-8 text-stone-300 mb-2" />
            Оберіть дати заїзду та виїзду для детального розрахунку
          </div>
        )}

        <div className="mt-6">
          <Button
            onClick={onProceed}
            disabled={!checkInDate || !checkOutDate}
            size="lg"
            className="w-full justify-center gap-2"
          >
            <span>Оформити бронювання</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-stone-500">
          <ShieldCheck className="h-4 w-4 text-emerald-700" />
          <span>Миттєве блокування слоту на 15 хвилин</span>
        </div>
      </CardContent>
    </Card>
  );
}
