'use client';

import React from 'react';
import { Calendar, Users, Clock, Sparkles } from 'lucide-react';
import { formatPrice } from '@/lib/utils';
import { OrderResponse } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

interface BookingItemsListProps {
  order: OrderResponse;
  formatShortDate: (dateStr?: string) => string;
}

function formatTime(isoStr?: string) {
  if (!isoStr) return null;
  try {
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return null;
    return d.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return null;
  }
}

export function BookingItemsList({ order, formatShortDate }: BookingItemsListProps) {
  const deposit = order.depositAmount || 0;
  const total = Number(order.totalPrice || 0);
  const remaining = Math.max(0, total - deposit);

  return (
    <div className="space-y-6">
      {/* Склад замовлення */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-3">
          Склад бронювання
        </h3>
        <div className="space-y-3">
          {order.items?.map((item) => {
            const isService = Boolean(item.serviceId || item.service || item.type === 'SERVICE');
            const dateStartStr = item.startDate || item.startTime;
            const dateEndStr = item.endDate || item.endTime;
            const timeStart = formatTime(item.startTime);
            const timeEnd = formatTime(item.endTime);
            const guestCount = item.guestCount || item.guestsCount;

            return (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between rounded-2xl border border-stone-200 p-4 gap-3 bg-stone-50/50 hover:bg-stone-50 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-stone-900 text-base">
                      {item.accommodation?.name ||
                        item.service?.name ||
                        (isService ? 'Релакс-послуга' : 'Купольний котедж')}
                    </span>
                    {isService && (
                      <Badge variant="secondary" className="text-[11px] bg-amber-100 text-amber-900 font-medium">
                        Послуга
                      </Badge>
                    )}
                  </div>

                  <div className="text-xs text-stone-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-stone-500" />
                      <span>
                        {formatShortDate(dateStartStr)}
                        {!isService && dateEndStr && dateEndStr !== dateStartStr
                          ? ` — ${formatShortDate(dateEndStr)}`
                          : ''}
                      </span>
                    </div>

                    {isService && timeStart && (
                      <div className="flex items-center gap-1.5 font-medium text-amber-900">
                        <Clock className="h-3.5 w-3.5 text-amber-700" />
                        <span>
                          {timeStart} {timeEnd ? `– ${timeEnd}` : ''}
                        </span>
                      </div>
                    )}

                    {guestCount && (
                      <div className="flex items-center gap-1 text-stone-500">
                        <Users className="h-3.5 w-3.5" />
                        <span>{guestCount} гостей</span>
                      </div>
                    )}
                  </div>

                  {/* Додаткові опції до послуги (віники, трави тощо) */}
                  {item.selectedOptions && item.selectedOptions.length > 0 && (
                    <div className="pt-1.5 flex flex-wrap gap-1.5">
                      {item.selectedOptions.map((opt) => (
                        <span
                          key={opt.id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] bg-white border border-stone-200 text-stone-700 font-medium"
                        >
                          <Sparkles className="h-3 w-3 text-amber-600" />
                          <span>{opt.serviceOption?.name || 'Опція'}</span>
                          {opt.price > 0 && (
                            <span className="text-stone-500 font-normal">
                              (+{formatPrice(opt.price)})
                            </span>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <span className="font-extrabold text-stone-900 text-lg">
                    {formatPrice(item.price)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Фінансовий блок */}
      <div className="rounded-2xl bg-white border border-stone-200 p-5 space-y-2.5 shadow-xs">
        <div className="flex justify-between text-sm text-stone-600">
          <span>Загальна сума замовлення:</span>
          <span className="font-semibold text-stone-900">{formatPrice(total)}</span>
        </div>
        {deposit > 0 && (
          <div className="flex justify-between text-sm text-emerald-800 font-medium">
            <span>Внесений завдаток онлайн:</span>
            <span className="font-bold">{formatPrice(deposit)}</span>
          </div>
        )}
        <div className="pt-2.5 border-t border-stone-200 flex justify-between font-bold text-base text-stone-900">
          <span>{deposit > 0 ? 'Залишок до сплати на місці:' : 'До сплати:'}</span>
          <span className="text-xl font-extrabold text-[#161618]">
            {formatPrice(deposit > 0 ? remaining : total)}
          </span>
        </div>
      </div>
    </div>
  );
}
