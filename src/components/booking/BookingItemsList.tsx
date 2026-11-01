'use client';

import React from 'react';
import { Calendar, Users } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { OrderResponse } from '@/lib/types';

interface BookingItemsListProps {
  order: OrderResponse;
  formatShortDate: (dateStr?: string) => string;
}

export function BookingItemsList({ order, formatShortDate }: BookingItemsListProps) {
  const deposit = order.depositAmount || 0;
  const total = Number(order.totalPrice || 0);
  const remaining = Math.max(0, total - deposit);

  return (
    <div className="space-y-6">
      {/* Склад замовлення */}
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-stone-500 mb-3">
          Склад бронювання
        </h3>
        <div className="space-y-3">
          {order.items?.map((item) => (
            <div
              key={item.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between rounded-xl border border-stone-200 p-4 gap-2 bg-stone-50/30"
            >
              <div>
                <span className="font-bold text-stone-900">
                  {item.accommodation?.name ||
                    item.service?.name ||
                    (item.type === 'ACCOMMODATION' ? 'Купольний котедж' : 'Релакс-послуга')}
                </span>
                <div className="text-xs text-stone-500 mt-0.5 flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 text-emerald-700" />
                  <span>
                    {formatShortDate(item.startDate)}{' '}
                    {item.endDate ? `— ${formatShortDate(item.endDate)}` : ''}
                  </span>
                  {item.guestsCount && (
                    <>
                      <span>•</span>
                      <Users className="h-3.5 w-3.5 text-emerald-700" />
                      <span>{item.guestsCount} гостей</span>
                    </>
                  )}
                </div>
              </div>
              <span className="font-bold text-stone-900 text-right">{formatPrice(item.price)}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Фінансовий блок */}
      <div className="rounded-2xl bg-stone-50 border border-stone-200 p-5 space-y-2">
        <div className="flex justify-between text-sm text-stone-600">
          <span>Загальна сума:</span>
          <span className="font-semibold text-stone-900">{formatPrice(total)}</span>
        </div>
        {deposit > 0 && (
          <div className="flex justify-between text-sm text-emerald-900 font-semibold">
            <span>Сплачений завдаток:</span>
            <span>{formatPrice(deposit)}</span>
          </div>
        )}
        <div className="pt-2 border-t border-stone-200 flex justify-between font-bold text-base text-stone-900">
          <span>{deposit > 0 ? 'Залишок до сплати на місці:' : 'До сплати:'}</span>
          <span className="text-lg text-emerald-950">
            {formatPrice(deposit > 0 ? remaining : total)}
          </span>
        </div>
      </div>
    </div>
  );
}
