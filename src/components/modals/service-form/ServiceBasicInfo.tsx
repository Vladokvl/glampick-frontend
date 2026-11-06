'use client';

import * as React from 'react';
import { UseFormRegister } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { ServiceCategory } from '@/lib/types';
import { CATEGORIES } from './serviceForm.helpers';
import { ServiceFormValues } from './serviceForm.types';

interface ServiceBasicInfoProps {
  register: UseFormRegister<ServiceFormValues>;
  category: ServiceCategory;
  onCategoryChange: (category: ServiceCategory) => void;
}

export const ServiceBasicInfo: React.FC<ServiceBasicInfoProps> = ({
  register,
  category,
  onCategoryChange,
}) => {
  return (
    <div className="space-y-4">
      {/* Назва та категорія */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#1A1A1E]">Назва послуги</label>
          <Input placeholder="Наприклад: Чан на терасі №1" {...register('name', { required: true })} />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#1A1A1E]">Категорія</label>
          <select
            className="w-full h-10 rounded-xl border border-[#1A1A1E]/15 bg-white px-3 text-sm text-[#1A1A1E] focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all cursor-pointer"
            value={category}
            onChange={(e) => onCategoryChange(e.target.value as ServiceCategory)}
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Опис */}
      <div className="space-y-1">
        <label className="text-xs font-semibold text-[#1A1A1E]">Опис для гостей</label>
        <textarea
          rows={2}
          className="w-full rounded-xl border border-[#1A1A1E]/15 bg-white p-3 text-sm text-[#1A1A1E] focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all placeholder:text-[#1A1A1E]/30 resize-y"
          placeholder="Гарячий чан на дубових дровах з панорамним видом..."
          {...register('description')}
        />
      </div>

      {/* Вартість, тривалість, екстра-година, місткість */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#1A1A1E]">Базова ціна (₴)</label>
          <Input type="number" {...register('basePrice')} />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#1A1A1E]">Тривалість сеансу (хв)</label>
          <Input type="number" step={15} {...register('durationMinutes')} />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#1A1A1E]">Доплата за екстра-годину (₴)</label>
          <Input type="number" {...register('pricePerExtraHour')} />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-[#1A1A1E]">Місткість (гостей)</label>
          <Input type="number" min={1} max={50} placeholder="6" {...register('capacityMax')} />
        </div>
      </div>
    </div>
  );
};
