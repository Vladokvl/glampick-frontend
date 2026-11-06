'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { availabilityApi } from '@/lib/api/availability';
import { CalendarDay } from '@/lib/types';
import { formatPrice } from '@/lib/utils';

interface MonthCalendarPickerProps {
  accommodationId: string;
  checkInDate: string | null;
  checkOutDate: string | null;
  onSelectDates: (checkIn: string, checkOut: string | null) => void;
  minNights?: number;
}

export function MonthCalendarPicker({
  accommodationId,
  checkInDate,
  checkOutDate,
  onSelectDates,
  minNights = 1,
}: MonthCalendarPickerProps) {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth() + 1); // 1-12

  const now = new Date();
  const currentRealYear = now.getFullYear();
  const currentRealMonth = now.getMonth() + 1;
  const isPastMonth =
    currentYear < currentRealYear ||
    (currentYear === currentRealYear && currentMonth <= currentRealMonth);

  // Отримання календаря на обраний місяць
  const { data: calendarData, isLoading } = useQuery({
    queryKey: ['calendar', accommodationId, currentYear, currentMonth],
    queryFn: async () => {
      try {
        return await availabilityApi.getAccommodationCalendar(accommodationId, currentYear, currentMonth);
      } catch {
        return { accommodationId, year: currentYear, month: currentMonth, days: [] };
      }
    },
  });

  const monthNames = [
    'Січень', 'Лютий', 'Березень', 'Квітень', 'Травень', 'Червень',
    'Липень', 'Серпень', 'Вересень', 'Жовтень', 'Листопад', 'Грудень',
  ];

  const handlePrevMonth = () => {
    if (isPastMonth) return;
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

  // Визначення відступу для першого дня місяця (Понеділок = 0)
  const firstDayOfMonth = new Date(currentYear, currentMonth - 1, 1).getDay();
  const startOffset = (firstDayOfMonth + 6) % 7; // Понеділок перший

  const daysList = calendarData?.days || [];

  const handleDayClick = (day: CalendarDay) => {
    const isChoosingCheckout = Boolean(
      checkInDate && !checkOutDate && new Date(day.date) > new Date(checkInDate)
    );
    if (!day.isAvailable && !isChoosingCheckout) return;

    if (!checkInDate || (checkInDate && checkOutDate)) {
      // Перший клік — вибір дати заїзду
      onSelectDates(day.date, null);
    } else if (checkInDate && !checkOutDate) {
      // Другий клік — вибір дати виїзду
      if (new Date(day.date) <= new Date(checkInDate)) {
        // Якщо клікнули раніше заїзду, перевстановлюємо заїзд
        onSelectDates(day.date, null);
      } else {
        // Перевіряємо, чи немає зайнятих днів у діапазоні
        const inBetweenBlocked = daysList.some((d) => {
          return (
            new Date(d.date) > new Date(checkInDate) &&
            new Date(d.date) < new Date(day.date) &&
            !d.isAvailable
          );
        });

        if (inBetweenBlocked) {
          toast.warning('В обраному діапазоні є вже заброньовані дати. Будь ласка, оберіть інший період.');
          return;
        }

        onSelectDates(checkInDate, day.date);
      }
    }
  };

  const isSelected = (dateStr: string) => {
    return dateStr === checkInDate || dateStr === checkOutDate;
  };

  const isInRange = (dateStr: string) => {
    if (!checkInDate || !checkOutDate) return false;
    const current = new Date(dateStr);
    return current > new Date(checkInDate) && current < new Date(checkOutDate);
  };

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      {/* Navigation Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-stone-900">
            {monthNames[currentMonth - 1]} {currentYear}
          </h3>
          <p className="text-xs text-stone-500">
            Зеленим позначено вільні дні з актуальною ціною за добу
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleNextMonth}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold text-stone-500 mb-2">
        <span>Пн</span>
        <span>Вт</span>
        <span>Ср</span>
        <span>Чт</span>
        <span>Пт</span>
        <span className="text-amber-700">Сб</span>
        <span className="text-amber-700">Нд</span>
      </div>

      {/* Days grid */}
      <div className="grid grid-cols-7 gap-1.5">
        {/* Empty slots before day 1 */}
        {Array.from({ length: startOffset }).map((_, i) => (
          <div key={`empty-${i}`} className="aspect-square rounded-xl bg-transparent" />
        ))}

        {daysList.map((day) => {
          const selected = isSelected(day.date);
          const inRange = isInRange(day.date);
          const dayNumber = new Date(day.date).getDate();

          let buttonClasses = 'aspect-square rounded-xl p-1 flex flex-col items-center justify-between text-xs transition-all select-none border ';

          if (!day.isAvailable) {
            buttonClasses += 'bg-stone-100 text-stone-400 border-transparent cursor-not-allowed opacity-60';
          } else if (selected) {
            buttonClasses += 'bg-emerald-800 text-white border-emerald-800 font-bold shadow-md scale-105 z-10';
          } else if (inRange) {
            buttonClasses += 'bg-emerald-100/70 text-emerald-950 border-emerald-200';
          } else {
            buttonClasses += 'bg-stone-50 hover:bg-emerald-50 hover:border-emerald-300 text-stone-900 border-stone-100 cursor-pointer';
          }

          const isClickableAsCheckout = Boolean(
            checkInDate && !checkOutDate && new Date(day.date) > new Date(checkInDate)
          );
          const isBlocked = !day.isAvailable && !isClickableAsCheckout;

          return (
            <button
              key={day.date}
              type="button"
              disabled={isBlocked}
              onClick={() => handleDayClick(day)}
              className={buttonClasses}
            >
              <span className={`text-sm ${selected ? 'font-bold text-white' : 'font-medium'}`}>
                {dayNumber}
              </span>

              {day.isAvailable ? (
                <span className={`text-[10px] leading-tight ${selected ? 'text-emerald-100' : 'text-stone-500'}`}>
                  {formatPrice(day.price)}
                </span>
              ) : isClickableAsCheckout ? (
                <span className="text-[9px] text-[#C09A18] font-bold">Виїзд</span>
              ) : (
                <span className="text-[9px] text-stone-400">Зайнято</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend & Selected info */}
      <div className="mt-6 border-t border-stone-100 pt-4 flex flex-wrap items-center justify-between text-xs text-stone-600 gap-3">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-md bg-stone-50 border border-stone-200" />
            Вільні дати
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-md bg-stone-200" />
            Заброньовано
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-md bg-emerald-800" />
            Обраний період
          </span>
        </div>

        {checkInDate && !checkOutDate && (
          <span className="text-amber-800 font-medium animate-pulse">
            Тепер оберіть дату виїзду
          </span>
        )}
      </div>
    </div>
  );
}
