'use client';

import React from 'react';
import { FormFieldTooltip } from '@/components/ui/FormFieldTooltip';
import { PricingTemplate } from '@/lib/types';

interface AccommodationPricingSectionProps {
  pricePerNight: number | '';
  setPricePerNight: (val: number | '') => void;
  weekendPrice: number | '';
  setWeekendPrice: (val: number | '') => void;
  capacityIncluded: number | '';
  setCapacityIncluded: (val: number | '') => void;
  capacityMax: number | '';
  setCapacityMax: (val: number | '') => void;
  extraGuestFee: number | '';
  setExtraGuestFee: (val: number | '') => void;
  pricingTemplateId: string;
  setPricingTemplateId: (val: string) => void;
  pricingTemplates: PricingTemplate[];
}

export function AccommodationPricingSection({
  pricePerNight,
  setPricePerNight,
  weekendPrice,
  setWeekendPrice,
  capacityIncluded,
  setCapacityIncluded,
  capacityMax,
  setCapacityMax,
  extraGuestFee,
  setExtraGuestFee,
  pricingTemplateId,
  setPricingTemplateId,
  pricingTemplates,
}: AccommodationPricingSectionProps) {
  return (
    <div className="space-y-4 pt-2 border-t border-[#1A1A1E]/10">
      <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
        Ціноутворення та місткість
      </h3>

      <div className="space-y-1.5">
        <label htmlFor="acc-pricing-template" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
          <span>Шаблон базових тарифів</span>
          <FormFieldTooltip content="Дозволяє застосувати єдиний тариф до кількох помешкань або вказати індивідуальні ціни." />
        </label>
        <select
          id="acc-pricing-template"
          value={pricingTemplateId}
          onChange={(e) => {
            const val = e.target.value;
            setPricingTemplateId(val);
            if (val) {
              const selectedTemplate = pricingTemplates.find((t) => t.id === val);
              if (selectedTemplate) {
                setPricePerNight(selectedTemplate.pricePerNight);
                setWeekendPrice(selectedTemplate.weekendPrice ?? '');
                setCapacityIncluded(selectedTemplate.capacityIncluded ?? 2);
                setExtraGuestFee(selectedTemplate.extraGuestFee ?? 0);
              }
            }
          }}
          className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all cursor-pointer"
        >
          <option value="">Індивідуальні ціни (без шаблону)</option>
          {pricingTemplates.map((tmpl) => (
            <option key={tmpl.id} value={tmpl.id}>
              {tmpl.name} ({tmpl.pricePerNight} ₴)
            </option>
          ))}
        </select>
        {pricingTemplateId && (
          <p className="text-xs text-[#1A1A1E] bg-[#C09A18]/10 border border-[#C09A18]/30 rounded-xl p-2.5 flex items-center gap-1.5 mt-1 font-medium">
            <span>💡 При зміні цін у цьому шаблоні вони автоматично оновляться в усіх прив’язаних помешканнях.</span>
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="acc-price-weekday" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
            <span>Ціна за добу в будні (₴) *</span>
            <FormFieldTooltip content="Вартість проживання за добу з неділі/понеділка по четвер." />
          </label>
          <input
            id="acc-price-weekday"
            type="number"
            min="0"
            required
            value={pricePerNight}
            onChange={(e) => setPricePerNight(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder="5000"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm tabular-nums focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all placeholder:text-[#1A1A1E]/30"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="acc-price-weekend" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
            <span>Ціна у вихідні (пт-нд, ₴)</span>
            <FormFieldTooltip content="Підвищена ціна на п’ятницю та суботу. Залиште порожнім, якщо ціна однакова." />
          </label>
          <input
            id="acc-price-weekend"
            type="number"
            min="0"
            value={weekendPrice}
            onChange={(e) => setWeekendPrice(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder="напр. 6500"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm tabular-nums focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all placeholder:text-[#1A1A1E]/30"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="acc-cap-included" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
            <span>Включено гостей *</span>
            <FormFieldTooltip content="Кількість людей, що входять у базову ціну доби без доплат (наприклад, 2 особи)." />
          </label>
          <input
            id="acc-cap-included"
            type="number"
            min="1"
            required
            value={capacityIncluded}
            onChange={(e) => setCapacityIncluded(e.target.value === '' ? '' : Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm tabular-nums focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="acc-cap-max" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
            <span>Макс. місткість *</span>
            <FormFieldTooltip content="Гранична кількість гостей (з урахуванням розкладних диванів, додаткових ліжок)." />
          </label>
          <input
            id="acc-cap-max"
            type="number"
            min="1"
            required
            value={capacityMax}
            onChange={(e) => setCapacityMax(e.target.value === '' ? '' : Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm tabular-nums focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="acc-extra-guest-fee" className="flex items-center text-xs font-semibold text-[#1A1A1E]">
            <span>Доплата за гостя (₴/ніч)</span>
            <FormFieldTooltip content="Доплата за кожного гостя понад базову кількість за кожну ніч перебування." />
          </label>
          <input
            id="acc-extra-guest-fee"
            type="number"
            min="0"
            value={extraGuestFee}
            onChange={(e) => setExtraGuestFee(e.target.value === '' ? '' : Number(e.target.value))}
            placeholder="500"
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm tabular-nums focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all placeholder:text-[#1A1A1E]/30"
          />
        </div>
      </div>
    </div>
  );
}
