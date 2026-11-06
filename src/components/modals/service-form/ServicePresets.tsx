'use client';

import * as React from 'react';
import { Sparkles } from 'lucide-react';

export type PresetType = 'CHAN' | 'JACUZZI' | 'SAUNA' | 'BBQ';

interface ServicePresetsProps {
  onApplyPreset: (type: PresetType) => void;
}

export const ServicePresets: React.FC<ServicePresetsProps> = ({ onApplyPreset }) => {
  return (
    <div className="rounded-2xl bg-[#C09A18]/10 border border-[#C09A18]/30 p-3.5 space-y-2">
      <span className="text-xs font-bold text-[#1A1A1E] flex items-center gap-1.5">
        <Sparkles className="h-3.5 w-3.5 text-[#C09A18]" />
        Швидкі пресети (налаштування в один клік):
      </span>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onApplyPreset('CHAN')}
          className="px-3 py-1.5 rounded-xl bg-white border border-[#1A1A1E]/15 text-xs font-semibold text-[#1A1A1E] hover:border-[#C09A18] hover:bg-[#ECECEE]/50 transition-all cursor-pointer shadow-xs active:scale-[0.98]"
        >
          🪵 Чан на дровах
        </button>
        <button
          type="button"
          onClick={() => onApplyPreset('SAUNA')}
          className="px-3 py-1.5 rounded-xl bg-white border border-[#1A1A1E]/15 text-xs font-semibold text-[#1A1A1E] hover:border-[#C09A18] hover:bg-[#ECECEE]/50 transition-all cursor-pointer shadow-xs active:scale-[0.98]"
        >
          🧖‍♀️ Сауна / Лазня
        </button>
        <button
          type="button"
          onClick={() => onApplyPreset('BBQ')}
          className="px-3 py-1.5 rounded-xl bg-white border border-[#1A1A1E]/15 text-xs font-semibold text-[#1A1A1E] hover:border-[#C09A18] hover:bg-[#ECECEE]/50 transition-all cursor-pointer shadow-xs active:scale-[0.98]"
        >
          🍖 Альтанка / BBQ
        </button>
        <button
          type="button"
          onClick={() => onApplyPreset('JACUZZI')}
          className="px-3 py-1.5 rounded-xl bg-white border border-[#1A1A1E]/15 text-xs font-semibold text-[#1A1A1E] hover:border-[#C09A18] hover:bg-[#ECECEE]/50 transition-all cursor-pointer shadow-xs active:scale-[0.98]"
        >
          🛁 Джакузі
        </button>
      </div>
    </div>
  );
};
