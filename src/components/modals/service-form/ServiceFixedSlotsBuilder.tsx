'use client';

import * as React from 'react';
import { Sparkles, Clock, Plus, X, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import {
  PRESET_HOURS,
  PRESET_HALF_HOURS,
  parseMinutes,
  formatMinutes,
} from './serviceForm.helpers';
import { SlotCollisionWarning } from './serviceForm.types';

interface ServiceFixedSlotsBuilderProps {
  fixedSlots: string[];
  durationMin: number;
  collisionWarnings: SlotCollisionWarning[];
  onToggleSlot: (time: string) => void;
  onSetSlots: (slots: string[]) => void;
  onAutoGenerateGrid: () => void;
}

export const ServiceFixedSlotsBuilder: React.FC<ServiceFixedSlotsBuilderProps> = ({
  fixedSlots,
  durationMin,
  collisionWarnings,
  onToggleSlot,
  onSetSlots,
  onAutoGenerateGrid,
}) => {
  const [customTimeInput, setCustomTimeInput] = React.useState('16:00');
  const [showHalfHours, setShowHalfHours] = React.useState(false);

  const handleAddCustomSlot = () => {
    if (!/^\d{2}:\d{2}$/.test(customTimeInput)) {
      toast.error('Введіть коректний час у форматі ГГ:ХХ (наприклад 16:30)');
      return;
    }
    if (fixedSlots.includes(customTimeInput)) {
      toast.info('Цей слот вже додано');
      return;
    }
    onSetSlots(
      [...fixedSlots, customTimeInput].sort((a, b) => parseMinutes(a) - parseMinutes(b))
    );
  };

  return (
    <div className="pt-2 border-t border-[#1A1A1E]/10 space-y-4 bg-white p-4 rounded-xl border border-[#1A1A1E]/15">
      {/* 1. Розумні шаблони сітки */}
      <div>
        <span className="block text-xs font-semibold text-[#1A1A1E] mb-2">
          Швидкі шаблони авто-сітки:
        </span>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onAutoGenerateGrid}
            className="px-3 py-1.5 rounded-xl bg-[#C09A18] hover:bg-[#A88512] text-[#1A1A1E] text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs active:scale-[0.98]"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>⚡ Розрахувати за буферами</span>
          </button>
          <button
            type="button"
            onClick={() => onSetSlots(['11:00', '15:00', '19:00'])}
            className="px-3 py-1.5 rounded-xl bg-[#ECECEE] text-[#1A1A1E] text-xs font-semibold hover:bg-[#ECECEE]/70 transition-colors cursor-pointer"
          >
            3 сеанси (11:00, 15:00, 19:00)
          </button>
          <button
            type="button"
            onClick={() => onSetSlots(['10:00', '13:30', '17:00', '20:30'])}
            className="px-3 py-1.5 rounded-xl bg-[#ECECEE] text-[#1A1A1E] text-xs font-semibold hover:bg-[#ECECEE]/70 transition-colors cursor-pointer"
          >
            4 сеанси (10:00, 13:30, 17:00, 20:30)
          </button>
          <button
            type="button"
            onClick={() => onSetSlots(['17:00', '20:30'])}
            className="px-3 py-1.5 rounded-xl bg-[#ECECEE] text-[#1A1A1E] text-xs font-semibold hover:bg-[#ECECEE]/70 transition-colors cursor-pointer"
          >
            2 вечірні (17:00, 20:30)
          </button>
          {fixedSlots.length > 0 && (
            <button
              type="button"
              onClick={() => onSetSlots([])}
              className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              Очистити
            </button>
          )}
        </div>
      </div>

      {/* 2. Інтерактивна часова сітка */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-[#1A1A1E]">
            Оберіть години сеансів у клік:
          </span>
          <button
            type="button"
            onClick={() => setShowHalfHours(!showHalfHours)}
            className="text-xs text-[#C09A18] hover:underline font-semibold cursor-pointer"
          >
            {showHalfHours ? 'Приховати півгодини (:30)' : '+ Показати півгодини (:30)'}
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESET_HOURS.map((hour) => {
            const isActive = fixedSlots.includes(hour);
            return (
              <button
                key={hour}
                type="button"
                onClick={() => onToggleSlot(hour)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#1A1A1E] text-white shadow-xs'
                    : 'bg-white border border-[#1A1A1E]/15 text-[#1A1A1E] hover:bg-[#ECECEE]'
                }`}
              >
                {isActive ? '✓ ' : ''}
                {hour}
              </button>
            );
          })}
        </div>

        {showHalfHours && (
          <div className="flex flex-wrap gap-1.5 pt-2 mt-2 border-t border-dashed border-[#1A1A1E]/15">
            {PRESET_HALF_HOURS.map((halfHour) => {
              const isActive = fixedSlots.includes(halfHour);
              return (
                <button
                  key={halfHour}
                  type="button"
                  onClick={() => onToggleSlot(halfHour)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#1A1A1E] text-white shadow-xs'
                      : 'bg-white border border-[#1A1A1E]/15 text-[#1A1A1E] hover:bg-[#ECECEE]'
                  }`}
                >
                  {isActive ? '✓ ' : ''}
                  {halfHour}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Додати кастомний час вручну */}
      <div className="flex items-center gap-2 pt-1">
        <span className="text-xs text-[#1A1A1E]/70 font-medium">Або вкажіть свій час:</span>
        <Input
          type="time"
          value={customTimeInput}
          onChange={(e) => setCustomTimeInput(e.target.value)}
          className="h-8 w-28 text-xs font-mono"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddCustomSlot}
          className="h-8 gap-1 text-xs"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Додати</span>
        </Button>
      </div>

      {/* 4. Список активних слотів і таймлайн сеансів */}
      <div className="pt-3 border-t border-[#1A1A1E]/10 space-y-2">
        <span className="block text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
          Активні слоти ({fixedSlots.length}):
        </span>

        {fixedSlots.length === 0 ? (
          <p className="text-xs text-[#1A1A1E]/40 italic">
            Жодного слоту не обрано. Скористайтеся авто-сіткою або клікніть на години вище.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {fixedSlots.map((time) => {
              const startM = parseMinutes(time);
              const endM = startM + durationMin;
              return (
                <div
                  key={time}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#C09A18]/15 border border-[#C09A18]/30 text-[#1A1A1E] text-xs font-semibold"
                >
                  <Clock className="h-3.5 w-3.5 text-[#C09A18]" />
                  <span>
                    {time} – {formatMinutes(endM)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleSlot(time)}
                    className="ml-1 text-[#1A1A1E]/40 hover:text-rose-600 cursor-pointer"
                    title="Видалити слот"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {/* Попередження про накладки */}
        {collisionWarnings.length > 0 && (
          <div className="mt-3 rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-900 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-red-800">
              <AlertTriangle className="h-4 w-4" />
              <span>Увага: виявлено конфлікт часу між сеансами!</span>
            </div>
            {collisionWarnings.map((w, idx) => (
              <p key={idx} className="text-[11px] text-red-700 pl-5">
                • {w.message}
              </p>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
