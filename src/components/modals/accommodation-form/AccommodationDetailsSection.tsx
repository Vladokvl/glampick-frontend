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
            type="text"
            pattern="^([01]\d|2[0-3]):([0-5]\d)$"
            value={checkInTime}
            onChange={(e) => setCheckInTime(e.target.value)}
            placeholder="14:00"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all placeholder:text-[#1A1A1E]/30"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="acc-check-out-time" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
            <span>Час виїзду (check-out)</span>
            <FormFieldTooltip content="Час, до якого гості мають звільнити приміщення у день виїзду (наприклад, 11:00)." />
          </label>
          <input
            id="acc-check-out-time"
            type="text"
            pattern="^([01]\d|2[0-3]):([0-5]\d)$"
            value={checkOutTime}
            onChange={(e) => setCheckOutTime(e.target.value)}
            placeholder="11:00"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all placeholder:text-[#1A1A1E]/30"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="acc-shared-asset" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
          <span>Спільне обладнання / зона</span>
          <FormFieldTooltip content="Якщо до будиночка прив'язана спільна зона чи чан, їх зайнятість буде взаємоузгоджуватися." />
        </label>
        <select
          id="acc-shared-asset"
          value={sharedAssetId}
          onChange={(e) => setSharedAssetId(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all cursor-pointer"
        >
          <option value="">Немає (вільне користування)</option>
          {sharedAssets.map((asset) => (
            <option key={asset.id} value={asset.id}>
              {asset.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
