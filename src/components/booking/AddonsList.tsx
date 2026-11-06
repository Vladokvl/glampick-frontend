'use client';

import React from 'react';
import { AddonService } from '@/lib/types';
import { SelectedAddon } from '@/stores/bookingStore';
import { formatPrice } from '@/lib/utils';
import { Clock, Calendar as CalendarIcon, Info } from 'lucide-react';

interface AddonsListProps {
  addons: AddonService[];
  selectedAddons: SelectedAddon[];
  stayDates?: string[]; // Усі дні проживання (від checkIn до checkOut - 1)
  onToggleAddon: (addon: AddonService) => void;
  onToggleOption: (serviceId: string, optionId: string) => void;
  onToggleDate?: (serviceId: string, date: string) => void;
  onChangeReadyTime?: (serviceId: string, readyTime: string) => void;
}

const READY_TIME_OPTIONS = ['16:00', '17:00', '18:00', '19:00', '20:00'];

function formatShortDate(dateStr: string) {
  try {
    const d = new Date(dateStr + 'T00:00:00');
    const day = d.getDate();
    const months = ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру'];
    const weekdays = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    return `${weekdays[d.getDay()]}, ${day} ${months[d.getMonth()]}`;
  } catch {
    return dateStr;
  }
}

export function AddonsList({
  addons,
  selectedAddons,
  stayDates = [],
  onToggleAddon,
  onToggleOption,
  onToggleDate,
  onChangeReadyTime,
}: AddonsListProps) {
  if (!addons || addons.length === 0) {
    return null;
  }

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-white">
          3
        </span>
        <div>
          <h2 className="text-lg font-bold text-stone-900">
            Релакс-послуги для мешканців (Add-ons)
          </h2>
          <p className="text-xs text-stone-500">
            Спеціальні тарифи, вибір днів розтопки та безлімітний вечірній час
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {addons.map((addon) => {
          const isSelected = selectedAddons.some((a) => a.addon.serviceId === addon.serviceId);
          const currentSelection = selectedAddons.find((a) => a.addon.serviceId === addon.serviceId);
          const selectedDates = currentSelection?.selectedDates ?? (stayDates.length > 0 ? [stayDates[0]] : []);
          const readyTime = currentSelection?.readyTime || addon.defaultReadyTime || '18:00';
          const daysCount = isSelected ? Math.max(1, selectedDates.length) : 1;
          const serviceTotal = addon.price * daysCount;

          return (
            <div
              key={addon.serviceId}
              className={`rounded-xl border p-4 transition-all ${
                isSelected
                  ? 'border-emerald-700 bg-emerald-50/40 shadow-xs'
                  : 'border-stone-200 bg-stone-50/50 hover:border-stone-300'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <label className="flex items-start gap-3 cursor-pointer flex-1">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => onToggleAddon(addon)}
                    className="mt-1 h-4 w-4 rounded-sm border-stone-300 text-emerald-800 focus:ring-emerald-700 cursor-pointer"
                  />
                  <div>
                    <span className="font-bold text-stone-900">{addon.name}</span>
                    <p className="mt-1 text-xs text-stone-600">{addon.description}</p>
                  </div>
                </label>

                <div className="text-right shrink-0">
                  <span className="font-bold text-stone-900">
                    +{formatPrice(isSelected ? serviceTotal : addon.price)}
                  </span>
                  {isSelected && daysCount > 1 && (
                    <span className="block text-[11px] text-stone-500 font-medium">
                      за {daysCount} {daysCount < 5 ? 'дні' : 'днів'}
                    </span>
                  )}
                  {addon.isUnlimitedTime && (
                    <span className="block text-[10px] text-emerald-700 font-medium">
                      Безліміт на вечір
                    </span>
                  )}
                </div>
              </div>

              {/* Правила користування (usageRules) */}
              <div className="mt-3 text-xs text-stone-600 bg-stone-100/90 rounded-lg p-2.5 flex items-start gap-2 border border-stone-200/60">
                <Info className="h-4 w-4 shrink-0 text-amber-700 mt-0.5" />
                <span>
                  {addon.usageRules ||
                    '1 вечірня розтопка на обрану добу (з 16:00 до 20:00). Чан готується індивідуально для вас і залишається гарячим на весь вечір.'}
                </span>
              </div>

              {isSelected && (
                <div className="mt-4 pt-3 border-t border-emerald-200/60 space-y-4">
                  {/* Вибір днів проживання для послуги */}
                  {stayDates.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-800 mb-2">
                        <CalendarIcon className="h-3.5 w-3.5 text-emerald-700" />
                        <span>Оберіть дні, коли бажаєте скористатися послугою:</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {stayDates.map((d) => {
                          const isDaySelected = selectedDates.includes(d);
                          return (
                            <button
                              key={d}
                              type="button"
                              onClick={() => onToggleDate?.(addon.serviceId, d)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                                isDaySelected
                                  ? 'bg-emerald-800 text-white shadow-xs'
                                  : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-100'
                              }`}
                            >
                              {isDaySelected ? '✓ ' : ''}
                              {formatShortDate(d)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Вибір бажаного часу готовності */}
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-800 mb-2">
                      <Clock className="h-3.5 w-3.5 text-emerald-700" />
                      <span>Бажаний час готовності:</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {READY_TIME_OPTIONS.map((time) => {
                        const isTimeSelected = readyTime === time;
                        return (
                          <button
                            key={time}
                            type="button"
                            onClick={() => onChangeReadyTime?.(addon.serviceId, time)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                              isTimeSelected
                                ? 'bg-stone-900 text-white shadow-xs'
                                : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-100'
                            }`}
                          >
                            {time}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Додаткові опції (віники, аромамасла) */}
                  {addon.options && addon.options.length > 0 && (
                    <div className="pt-2 border-t border-stone-200/60 space-y-2">
                      <p className="text-xs font-semibold text-stone-800">Оберіть наповнення та аксесуари:</p>
                      {addon.options.map((opt) => {
                        const optSelected = currentSelection?.selectedOptionIds.includes(opt.id);
                        return (
                          <label
                            key={opt.id}
                            className="flex items-center justify-between text-xs text-stone-700 cursor-pointer hover:bg-stone-50 p-1.5 rounded-md transition-colors"
                          >
                            <span className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={optSelected}
                                onChange={() => onToggleOption(addon.serviceId, opt.id)}
                                className="h-3.5 w-3.5 rounded-sm text-emerald-800"
                              />
                              {opt.name}
                            </span>
                            <span className="font-medium text-stone-600">+{formatPrice(opt.price)}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
