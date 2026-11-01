'use client';

import React from 'react';
import { Flame, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';

interface BookingUpsellSectionProps {
  availableServices: any[];
  selectedUpsellServiceId: string | null;
  selectedUpsellDate: string;
  selectedUpsellTime: string;
  stayDates: string[];
  isAddingItem: boolean;
  onSelectService: (id: string, defaultTime: string) => void;
  onCancelSelection: () => void;
  onSelectDate: (date: string) => void;
  onSelectTime: (time: string) => void;
  onConfirmAdd: (service: any) => void;
  formatShortDate: (dateStr?: string) => string;
}

export function BookingUpsellSection({
  availableServices,
  selectedUpsellServiceId,
  selectedUpsellDate,
  selectedUpsellTime,
  stayDates,
  isAddingItem,
  onSelectService,
  onCancelSelection,
  onSelectDate,
  onSelectTime,
  onConfirmAdd,
  formatShortDate,
}: BookingUpsellSectionProps) {
  if (availableServices.length === 0) return null;

  return (
    <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/40 p-6">
      <div className="flex items-center gap-2 mb-2">
        <Flame className="h-5 w-5 text-amber-800" />
        <h3 className="text-base font-bold text-stone-900">
          Бажаєте додати гарячий чан або спа до вашого відпочинку?
        </h3>
      </div>
      <p className="text-xs text-stone-600 mb-4">
        Ви можете добронювати релакс-послуги на будь-який день вашого проживання за ексклюзивним
        тарифом для мешканців.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {availableServices.map((srv: any) => {
          const isSelected = selectedUpsellServiceId === srv.id;
          return (
            <div
              key={srv.id}
              className={`rounded-xl border p-4 transition-all bg-white ${
                isSelected
                  ? 'border-amber-800 ring-2 ring-amber-700/20'
                  : 'border-stone-200 hover:border-amber-300'
              }`}
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <h4 className="font-bold text-stone-900 text-sm">{srv.name}</h4>
                  <p className="text-xs text-stone-500 mt-0.5">{srv.description}</p>
                </div>
                <span className="font-bold text-amber-900 shrink-0 text-sm">
                  {srv.price === 0 ? 'Безкоштовно' : `+${formatPrice(srv.price)}`}
                </span>
              </div>

              {srv.usageRules && (
                <div className="mt-2 text-[11px] text-stone-600 bg-stone-50 rounded-lg p-2 border border-stone-200/50">
                  {srv.usageRules}
                </div>
              )}

              {!isSelected ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSelectService(srv.id, srv.defaultReadyTime || '18:00')}
                  className="w-full mt-3 border-amber-800 text-amber-900 hover:bg-amber-50 gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Обрати дату та час</span>
                </Button>
              ) : (
                <div className="mt-3 pt-3 border-t border-stone-100 space-y-3">
                  {/* Вибір дня */}
                  {stayDates.length > 0 && (
                    <div>
                      <span className="block text-xs font-semibold text-stone-700 mb-1.5">
                        Оберіть день проживання:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {stayDates.map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => onSelectDate(d)}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                              selectedUpsellDate === d
                                ? 'bg-amber-800 text-white'
                                : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                            }`}
                          >
                            {formatShortDate(d)}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Вибір часу */}
                  <div>
                    <span className="block text-xs font-semibold text-stone-700 mb-1.5">
                      Час готовності чану:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {['16:00', '17:00', '18:00', '19:00', '20:00'].map((time) => (
                        <button
                          key={time}
                          type="button"
                          onClick={() => onSelectTime(time)}
                          className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                            selectedUpsellTime === time
                              ? 'bg-stone-900 text-white'
                              : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      size="sm"
                      disabled={isAddingItem}
                      onClick={() => onConfirmAdd(srv)}
                      className="flex-1 bg-amber-800 hover:bg-amber-900 text-white font-bold"
                    >
                      {isAddingItem ? 'Додаємо...' : 'Підтвердити замовлення'}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={onCancelSelection}
                      className="text-stone-500"
                    >
                      Скасувати
                    </Button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
