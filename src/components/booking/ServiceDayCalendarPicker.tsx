'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { availabilityApi } from '@/lib/api/availability';
import { CalendarDay } from '@/lib/types';
import { formatPrice } from '@/lib/utils';

interface ServiceDayCalendarPickerProps {
  serviceId: string;
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (date: string) => void;
}

export function ServiceDayCalendarPicker({
  serviceId,
  selectedDate,
  onSelectDate,
}: ServiceDayCalendarPickerProps) {
  const initialDate = selectedDate ? new Date(selectedDate) : new Date();
  const [currentYear, setCurrentYear] = useState<number>(initialDate.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(initialDate.getMonth() + 1); // 1-12

  const todayStr = new Date().toISOString().split('T')[0];

  const { data: daysList = [], isLoading } = useQuery({
    queryKey: ['service-calendar', serviceId, currentYear, currentMonth],
    queryFn: async () => {
      try {
        return await availabilityApi.getServiceCalendar(serviceId, currentYear, currentMonth);
      } catch {
        // Fallback demo days
        const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
        const fallbackDays: CalendarDay[] = [];
        for (let d = 1; d <= daysInMonth; d++) {
          const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          fallbackDays.push({
            date: dateStr,
            isAvailable: dateStr >= todayStr,
            price: 2000,
          });
        }
        return fallbackDays;
      }
    },
  });

  const monthNames = [
    'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
    'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень',
  ];

  const handlePrevMonth = () => {
    if (currentMonth === 1) {
      setCurrentMonth(12);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 12) {
      setCurrentMonth(1);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const firstDayOfMonth = new Date(currentYear, currentMonth - 1, 1).getDay();
  const startOffset = (firstDayOfMonth + 6) % 7; // Понеділок = 0

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
      {/* Header Month / Year & Navigation */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-stone-900 text-base">
          {monthNames[currentMonth - 1]} {currentYear}
        </h3>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-stone-400 mb-2">
        <span>Пн</span>
        <span>Вт</span>
        <span>Ср</span>
        <span>Чт</span>
        <span>Пт</span>
        <span className="text-amber-700">Сб</span>
        <span className="text-amber-700">Нд</span>
      </div>

      {/* Month Days Grid */}
      {isLoading ? (
        <div className="grid grid-cols-7 gap-1.5 py-4">
          {Array.from({ length: 35 }).map((_, i) => (
            <div key={i} className="h-12 rounded-xl bg-stone-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-7 gap-1.5">
          {/* Empty offset days */}
          {Array.from({ length: startOffset }).map((_, i) => (
            <div key={`offset-${i}`} className="h-12" />
          ))}

          {daysList.map((day) => {
            const isPast = day.date < todayStr;
            const isSelected = selectedDate === day.date;
            const isAvailable = day.isAvailable && !isPast;
            const dayNum = parseInt(day.date.split('-')[2], 10);

            return (
              <button
                key={day.date}
                type="button"
                disabled={!isAvailable}
                onClick={() => onSelectDate(day.date)}
                className={`relative flex flex-col items-center justify-center h-12 rounded-xl text-xs transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-800 text-white font-bold shadow-md'
                    : isAvailable
                    ? 'bg-stone-50 hover:bg-amber-50 hover:border-amber-300 border border-stone-200 text-stone-800 font-medium'
                    : 'bg-stone-100/60 text-stone-300 border border-stone-100 cursor-not-allowed line-through'
                }`}
              >
                <span className="text-sm">{dayNum}</span>
                {day.price && isAvailable && !isSelected ? (
                  <span className="text-[9px] text-stone-500 font-normal">
                    {formatPrice(day.price)}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
