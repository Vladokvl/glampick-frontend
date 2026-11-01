'use client';

import * as React from 'react';
import { Layers } from 'lucide-react';
import { SharedAsset } from '@/lib/types';

interface ServiceSharedAssetSectionProps {
  isEditing: boolean;
  autoCreateAsset: boolean;
  onAutoCreateAssetChange: (val: boolean) => void;
  sharedAssetId: string;
  onSharedAssetIdChange: (id: string) => void;
  sharedAssets: SharedAsset[];
  isStandalone: boolean;
  onIsStandaloneChange: (val: boolean) => void;
}

export const ServiceSharedAssetSection: React.FC<ServiceSharedAssetSectionProps> = ({
  isEditing,
  autoCreateAsset,
  onAutoCreateAssetChange,
  sharedAssetId,
  onSharedAssetIdChange,
  sharedAssets,
  isStandalone,
  onIsStandaloneChange,
}) => {
  return (
    <div className="space-y-4">
      {/* 5. Фізична зона / Спільне обладнання (SharedAsset) */}
      <div className="rounded-2xl border border-[#1A1A1E]/15 bg-[#F5F5F7] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#C09A18]" />
          <span className="text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
            Фізична зона або спільний ресурс (Shared Asset)
          </span>
        </div>
        <p className="text-xs text-[#1A1A1E]/60">
          Якщо цей ресурс (наприклад, окрема чаша чану чи купіль) спільний для кількох котеджів або здається «з вулиці», прив'язка гарантує, що в один і той самий час ним користується лише 1 компанія гостей.
        </p>

        {!isEditing && (
          <label className="flex items-center gap-2 text-xs font-semibold text-[#1A1A1E] cursor-pointer p-2.5 rounded-xl bg-white border border-[#1A1A1E]/15">
            <input
              type="checkbox"
              checked={autoCreateAsset}
              onChange={(e) => onAutoCreateAssetChange(e.target.checked)}
              className="h-4 w-4 rounded-sm text-[#C09A18] accent-[#C09A18]"
            />
            <span>Автоматично створити новий фізичний ресурс із такою ж назвою</span>
          </label>
        )}

        {!autoCreateAsset && (
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#1A1A1E]">Оберіть існуючу зону:</label>
            <select
              className="w-full h-10 rounded-xl border border-[#1A1A1E]/15 bg-white px-3 text-sm text-[#1A1A1E] focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all cursor-pointer"
              value={sharedAssetId || ''}
              onChange={(e) => onSharedAssetIdChange(e.target.value)}
            >
              <option value="">Без прив'язки до спільної зони</option>
              {sharedAssets.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            {sharedAssets.length === 0 && (
              <p className="text-[11px] text-[#1A1A1E]/50 mt-1">
                У комплексі ще немає спільних ресурсів. Послуга може працювати без прив'язки, або позначте галочку вище для автоматичного створення зони.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Доступність окремо */}
      <div className="flex items-center space-x-2 pt-1">
        <input
          type="checkbox"
          id="isStandalone"
          className="h-4 w-4 rounded border-[#1A1A1E]/20 text-[#C09A18] accent-[#C09A18] focus:ring-[#C09A18]"
          checked={isStandalone}
          onChange={(e) => onIsStandaloneChange(e.target.checked)}
        />
        <label htmlFor="isStandalone" className="text-xs font-semibold text-[#1A1A1E] cursor-pointer">
          Доступна для бронювання "з вулиці" (без обов'язкового проживання в котеджі)
        </label>
      </div>
    </div>
  );
};
