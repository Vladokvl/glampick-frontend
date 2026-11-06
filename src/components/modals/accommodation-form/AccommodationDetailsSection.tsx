'use client';

import React from 'react';
import { FormFieldTooltip } from '@/components/ui/FormFieldTooltip';
import { SharedAsset } from '@/lib/types';

interface AccommodationDetailsSectionProps {
  minNights: number | '';
  setMinNights: (val: number | '') => void;
  bedrooms: number | '';
  setBedrooms: (val: number | '') => void;
  area: number | '';
  setArea: (val: number | '') => void;
  checkInTime: string;
  setCheckInTime: (val: string) => void;
  checkOutTime: string;
  setCheckOutTime: (val: string) => void;
  sharedAssetId: string;
  setSharedAssetId: (val: string) => void;
  sharedAssets: SharedAsset[];
}

export function AccommodationDetailsSection({
  minNights,
  setMinNights,
  bedrooms,
  setBedrooms,
  area,
  setArea,
  checkInTime,
  setCheckInTime,
  checkOutTime,
  setCheckOutTime,
  sharedAssetId,
  setSharedAssetId,
  sharedAssets,
}: AccommodationDetailsSectionProps) {
  return (
    <div className="space-y-4 pt-2 border-t border-[#1A1A1E]/10">
      <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
        Характеристики та розклад
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="acc-min-nights" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
            <span>Мін. ночей *</span>
            <FormFieldTooltip content="Мінімальна тривалість заїзду для цього помешкання (наприклад, 1 або 2 ночі)." />
          </label>
          <input
            id="acc-min-nights"
            type="number"
            min="1"
            required
            value={minNights}
            onChange={(e) => setMinNights(e.target.value === '' ? '' : Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm tabular-nums focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="acc-bedrooms" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
            <span>Спалень</span>
            <FormFieldTooltip content="Кількість окремих спальних кімнат або зон у будинку." />
          </label>
          <input
            id="acc-bedrooms"
            type="number"
            min="0"
            value={bedrooms}
            onChange={(e) => setBedrooms(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder="1"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm tabular-nums focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all placeholder:text-[#1A1A1E]/30"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="acc-area" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
            <span>Площа (м²)</span>
            <FormFieldTooltip content="Загальна корисна площа помешкання в квадратних метрах." />
          </label>
          <input
            id="acc-area"
            type="number"
            min="1"
            value={area}
            onChange={(e) => setArea(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder="36"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm tabular-nums focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all placeholder:text-[#1A1A1E]/30"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="acc-check-in-time" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
            <span>Час заїзду (check-in)</span>
            <FormFieldTooltip content="Час початку поселення гостей у день заїзду (наприклад, 14:00)." />
          </label>
          <input
            id="acc-check-in-time"
            type="time"
            step="1800"
            value={checkInTime}
            onChange={(e) => setCheckInTime(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm tabular-nums focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all cursor-pointer"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="acc-check-out-time" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
            <span>Час виїзду (check-out)</span>
            <FormFieldTooltip content="Час, до якого гості мають звільнити приміщення у день виїзду (наприклад, 11:00)." />
          </label>
          <input
            id="acc-check-out-time"
            type="time"
            step="1800"
            value={checkOutTime}
            onChange={(e) => setCheckOutTime(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm tabular-nums focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all cursor-pointer"
          />
        </div>
      </div>

      <details className="pt-2 group">
        <summary className="text-xs font-semibold text-[#1A1A1E]/60 hover:text-[#1A1A1E] cursor-pointer select-none flex items-center justify-between py-1">
          <span>Розширені налаштування (Спільний ресурс календаря)</span>
          <span className="text-[10px] text-[#C09A18] font-mono group-open:rotate-180 transition-transform">▼</span>
        </summary>
        <div className="pt-3 space-y-2 border-t border-[#1A1A1E]/10 mt-2">
          <p className="text-[11px] text-[#1A1A1E]/60 leading-relaxed bg-[#ECECEE]/50 p-2.5 rounded-xl border border-[#1A1A1E]/10">
            💡 <strong>Зверніть увагу:</strong> Додаткові послуги (чани, сауни, альтанки) прив’язуються до будиночка через кнопку <em>«Послуги та бонуси»</em>. Обирайте спільний ресурс тут лише якщо кілька об’єктів ділять один і той самий фізичний простір.
          </p>
          <div className="space-y-1.5">
            <label htmlFor="acc-shared-asset" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
              <span>Спільний ресурс календаря</span>
              <FormFieldTooltip content="Взаємне виключення: якщо зайнятий спільний ресурс, будиночок вважатиметься заблокованим." />
            </label>
            <select
              id="acc-shared-asset"
              value={sharedAssetId}
              onChange={(e) => setSharedAssetId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all cursor-pointer"
            >
              <option value="">Немає (стандартне незалежне житло)</option>
              {sharedAssets.map((asset) => (
                <option key={asset.id} value={asset.id}>
                  {asset.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </details>
    </div>
  );
}
