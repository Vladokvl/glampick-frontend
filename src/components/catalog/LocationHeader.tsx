'use client';

import React from 'react';
import { MapPin, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import { Location } from '@/lib/types';
import { LocationGallery } from './LocationGallery';

interface LocationHeaderProps {
  location: Location;
  accommodationsCount?: number;
  servicesCount?: number;
}

export function LocationHeader({
  location,
  accommodationsCount,
  servicesCount,
}: LocationHeaderProps) {
  const accCount = accommodationsCount ?? location.accommodations?.length ?? location._count?.accommodations ?? 0;
  const srvCount = servicesCount ?? location.services?.length ?? location._count?.services ?? 0;
  const startHour = location.workStartHour ?? 10;
  const endHour = location.workEndHour ?? 22;

  return (
    <div id="about" className="overflow-hidden rounded-3xl border border-[#1A1A1E]/10 bg-white shadow-sm scroll-mt-24">
      {/* Smart Photo Gallery (adapts to 1, 2, 3, or 4+ slider) */}
      <LocationGallery
        images={location.images || []}
        locationName={location.name}
      />

      {/* Location Identity Info */}
      <div className="p-6 sm:p-8 lg:p-10 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#1A1A1E]/10">
          <div>
            {(location.city || location.address) && (
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1A1A1E]/60 mb-2">
                {location.city && (
                  <span className="inline-flex items-center gap-1 text-[#C09A18] font-bold">
                    <MapPin className="h-3.5 w-3.5" />
                    {location.city}
                  </span>
                )}
                {location.city && location.address && (
                  <span className="text-[#1A1A1E]/20">•</span>
                )}
                {location.address && <span>{location.address}</span>}
              </div>
            )}

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#1A1A1E]">
              {location.name}
            </h1>
          </div>

          {/* Quick Badges */}
          <dl className="flex flex-wrap items-center gap-4 text-xs tabular-nums text-[#1A1A1E]/80">
            <div className="bg-[#ECECEE]/60 px-4 py-2.5 rounded-xl border border-[#1A1A1E]/5 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#C09A18]" />
              <div>
                <dt className="text-[10px] uppercase font-bold text-[#1A1A1E]/50">Години прийому</dt>
                <dd className="font-bold text-[#1A1A1E]">
                  {startHour}:00 – {endHour}:00
                </dd>
              </div>
            </div>

            {location.allowDeposit && (
              <div className="bg-[#ECECEE]/60 px-4 py-2.5 rounded-xl border border-[#1A1A1E]/5 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <div>
                  <dt className="text-[10px] uppercase font-bold text-[#1A1A1E]/50">Умови резерву</dt>
                  <dd className="font-bold text-[#1A1A1E]">
                    Завдаток {location.depositPercent}% онлайн
                  </dd>
                </div>
              </div>
            )}
          </dl>
        </div>

        {/* Description & Real Location Highlights */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1E]/50 mb-2">
              Про відпочинковий комплекс
            </h3>
            <p className="text-sm sm:text-base text-[#1A1A1E]/80 leading-relaxed font-normal whitespace-pre-line">
              {location.description || `Ласкаво просимо до відпочинкового комплексу «${location.name}». Оберіть вільні дати проживання або погодинні послуги нижче для прямого онлайн-бронювання.`}
            </p>
          </div>

          <div className="lg:col-span-4 bg-[#ECECEE]/40 p-4 rounded-2xl border border-[#1A1A1E]/5 space-y-2 text-xs">
            <div className="font-bold text-[#1A1A1E] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#C09A18]" />
              <span>Показники комплексу:</span>
            </div>
            <ul className="space-y-1.5 text-[#1A1A1E]/75 pt-1 tabular-nums">
              {accCount > 0 && (
                <li>
                  ✓ Проживання: <strong>{accCount}</strong>{' '}
                  {accCount === 1 ? "об'єкт" : accCount < 5 ? "об'єкти" : "об'єктів"}
                </li>
              )}
              {srvCount > 0 && (
                <li>
                  ✓ СПА та дозвілля: <strong>{srvCount}</strong>{' '}
                  {srvCount === 1 ? 'погодинна локація' : srvCount < 5 ? 'погодинні локації' : 'погодинних локацій'}
                </li>
              )}
              <li>
                ✓ Години роботи: <strong>{startHour}:00 – {endHour}:00</strong>
              </li>
              <li>✓ Пряме бронювання без комісії</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LocationHeader;
