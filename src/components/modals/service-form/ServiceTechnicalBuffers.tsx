'use client';

import * as React from 'react';
import { UseFormRegister } from 'react-hook-form';
import { Wrench, Info } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ServiceFormValues } from './serviceForm.types';

interface ServiceTechnicalBuffersProps {
  register: UseFormRegister<ServiceFormValues>;
  bufferBefore: number;
  bufferAfter: number;
  onBufferBeforeChange: (val: number) => void;
  onBufferAfterChange: (val: number) => void;
}

export const ServiceTechnicalBuffers: React.FC<ServiceTechnicalBuffersProps> = ({
  register,
  bufferBefore,
  bufferAfter,
  onBufferBeforeChange,
  onBufferAfterChange,
}) => {
  const totalGap = bufferAfter + bufferBefore;

  return (
    <div className="rounded-2xl border border-[#1A1A1E]/15 bg-[#F5F5F7] p-5 space-y-4">
      <div className="flex items-center gap-2">
        <Wrench className="h-4 w-4 text-[#C09A18]" />
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
            Технічні буфери: підготовка та прибирання
          </h3>
          <p className="text-xs text-[#1A1A1E]/60">
            Фізичний час, необхідний персоналу між сеансами для затоплення, заміни води та миття чаші
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-1">
        {/* Буфер перед сеансом (розтопка) */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[#1A1A1E]">
            Час підготовки перед сеансом (розтопка/нагрів)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {[15, 30, 45, 60, 90].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => onBufferBeforeChange(mins)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  bufferBefore === mins
                    ? 'bg-[#1A1A1E] text-white shadow-xs'
                    : 'bg-white border border-[#1A1A1E]/15 text-[#1A1A1E] hover:bg-[#ECECEE]'
                }`}
              >
                {mins} хв
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <Input
              type="number"
              step={15}
              {...register('bufferBeforeMin')}
              className="h-8 text-xs w-24 tabular-nums"
            />
            <span className="text-xs text-[#1A1A1E]/60">хв до старту гостя</span>
          </div>
        </div>

        {/* Буфер після сеансу (клінінг) */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-[#1A1A1E]">
            Час прибирання після сеансу (злив води/миття)
          </label>
          <div className="flex flex-wrap gap-1.5">
            {[15, 30, 45, 60].map((mins) => (
              <button
                key={mins}
                type="button"
                onClick={() => onBufferAfterChange(mins)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                  bufferAfter === mins
                    ? 'bg-[#1A1A1E] text-white shadow-xs'
                    : 'bg-white border border-[#1A1A1E]/15 text-[#1A1A1E] hover:bg-[#ECECEE]'
                }`}
              >
                {mins} хв
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <Input
              type="number"
              step={15}
              {...register('bufferAfterMin')}
              className="h-8 text-xs w-24 tabular-nums"
            />
            <span className="text-xs text-[#1A1A1E]/60">хв після виходу гостя</span>
          </div>
        </div>
      </div>

      {/* Підсумковий розрахунок вікна */}
      <div className="rounded-xl bg-[#C09A18]/10 border border-[#C09A18]/30 p-3 text-xs text-[#1A1A1E] flex items-start gap-2">
        <Info className="h-4 w-4 shrink-0 text-[#C09A18] mt-0.5" />
        <div>
          <strong>Сумарний технічний розрив між компаніями:</strong> {totalGap} хв (
          {Math.floor(totalGap / 60)} год {totalGap % 60} хв).
          <span className="block text-[#1A1A1E]/70 mt-0.5">
            Система гарантує, що наступний гість зможе потрапити в чан лише після завершення прибирання ({bufferAfter} хв) та повної розтопки нового сеансу ({bufferBefore} хв).
          </span>
        </div>
      </div>
    </div>
  );
};
