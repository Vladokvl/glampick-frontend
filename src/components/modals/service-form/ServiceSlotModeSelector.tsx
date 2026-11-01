'use client';

import * as React from 'react';
import { Clock, CheckCircle2 } from 'lucide-react';
import { SlotMode } from './serviceForm.types';

interface ServiceSlotModeSelectorProps {
  slotMode: SlotMode;
  onSlotModeChange: (mode: SlotMode) => void;
  slotStepMinutes: number;
  onSlotStepChange: (step: number) => void;
}

export const ServiceSlotModeSelector: React.FC<ServiceSlotModeSelectorProps> = ({
  slotMode,
  onSlotModeChange,
  slotStepMinutes,
  onSlotStepChange,
}) => {
  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-[#C09A18]" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
            Режим генерації слотів для бронювання
          </h3>
        </div>
        <p className="text-xs text-[#1A1A1E]/60 mt-0.5">
          Оберіть, як формується розклад для гостей комплексу
        </p>
      </div>

      {/* Перемикач Варіант А vs Варіант Б */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onSlotModeChange('DYNAMIC_STEP')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
            slotMode === 'DYNAMIC_STEP'
              ? 'border-[#C09A18] bg-white shadow-xs ring-2 ring-[#C09A18]/20'
              : 'border-[#1A1A1E]/15 bg-white/60 hover:bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#1A1A1E] text-sm">Варіант Б: Гнучкий старт</span>
            {slotMode === 'DYNAMIC_STEP' && (
              <CheckCircle2 className="h-4 w-4 text-[#C09A18]" />
            )}
          </div>
          <p className="text-xs text-[#1A1A1E]/60 mt-1">
            Гість обирає вільний час (напр. 13:30 або 15:00), а система сама вираховує розриви на прибирання та розтопку.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSlotModeChange('FIXED_SLOTS')}
          className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
            slotMode === 'FIXED_SLOTS'
              ? 'border-[#C09A18] bg-white shadow-xs ring-2 ring-[#C09A18]/20'
              : 'border-[#1A1A1E]/15 bg-white/60 hover:bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-bold text-[#1A1A1E] text-sm">Варіант А: Фіксовані сеанси</span>
            {slotMode === 'FIXED_SLOTS' && (
              <CheckCircle2 className="h-4 w-4 text-[#C09A18]" />
            )}
          </div>
          <p className="text-xs text-[#1A1A1E]/60 mt-1">
            Ви самостійно задаєте конкретні старти щодня (наприклад тільки 11:00, 15:00, 19:00).
          </p>
        </button>
      </div>

      {/* Налаштування Варіанту Б (Динамічний крок) */}
      {slotMode === 'DYNAMIC_STEP' && (
        <div className="pt-2 border-t border-[#1A1A1E]/10 space-y-3 bg-white p-4 rounded-xl border border-[#1A1A1E]/15">
          <label className="block text-xs font-semibold text-[#1A1A1E]">
            Бажаний крок між доступними стартами для гостей:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-[#1A1A1E]/15 cursor-pointer hover:bg-[#ECECEE]/40 transition-colors">
              <input
                type="radio"
                name="slotStepMinutes"
                checked={Number(slotStepMinutes) === 30}
                onChange={() => onSlotStepChange(30)}
                className="mt-0.5 text-[#C09A18] accent-[#C09A18]"
              />
              <div>
                <span className="text-xs font-bold text-[#1A1A1E]">Кожні 30 хвилин</span>
                <p className="text-[11px] text-[#1A1A1E]/60 mt-0.5">
                  11:00, 11:30, 12:00, 12:30... Максимальна гнучкість для гостя
                </p>
              </div>
            </label>

            <label className="flex items-start gap-2.5 p-3 rounded-xl border border-[#1A1A1E]/15 cursor-pointer hover:bg-[#ECECEE]/40 transition-colors">
              <input
                type="radio"
                name="slotStepMinutes"
                checked={Number(slotStepMinutes) === 60}
                onChange={() => onSlotStepChange(60)}
                className="mt-0.5 text-[#C09A18] accent-[#C09A18]"
              />
              <div>
                <span className="text-xs font-bold text-[#1A1A1E]">Кожну 1 годину (рівний час)</span>
                <p className="text-[11px] text-[#1A1A1E]/60 mt-0.5">
                  11:00, 12:00, 13:00... Простіший та круглий розклад
                </p>
              </div>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
