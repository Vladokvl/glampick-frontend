'use client';

import React from 'react';
import { MapPin, Phone, Clock, ShieldCheck, Waves, Sparkles } from 'lucide-react';
import { Location } from '@/lib/types';
import { LocationGallery } from './LocationGallery';

export function LocationHeader({ location }: { location: Location }) {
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
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#1A1A1E]/60 mb-2">
              <span className="inline-flex items-center gap-1 text-[#C09A18] font-bold">
                <MapPin className="h-3.5 w-3.5" />
                {location.city}
              </span>
              {location.address && (
                <>
                  <span className="text-[#1A1A1E]/20">•</span>
                  <span>{location.address}</span>
                </>
              )}
            </div>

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
                  {location.workStartHour || 10}:00 – {location.workEndHour || 22}:00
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

        {/* Description & Feature Highlights */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1E]/50 mb-2">
              Про відпочинковий комплекс
            </h3>
            <p className="text-sm sm:text-base text-[#1A1A1E]/80 leading-relaxed font-normal">
              {location.description || 'Затишний комплекс серед гірської природи з панорамними краєвидами, комфортними будинками та спа-купелями просто неба.'}
            </p>
          </div>

          <div className="lg:col-span-4 bg-[#ECECEE]/40 p-4 rounded-2xl border border-[#1A1A1E]/5 space-y-2 text-xs">
            <div className="font-bold text-[#1A1A1E] flex items-center gap-1.5">
              <Waves className="w-4 h-4 text-[#C09A18]" />
              <span>Зручності для гостей:</span>
            </div>
            <ul className="space-y-1.5 text-[#1A1A1E]/70 pt-1">
              <li>✓ Власна парковка на території</li>
              <li>✓ Швидкісний Wi-Fi та резервне живлення</li>
              <li>✓ Зона BBQ з мангалом та альтанкою</li>
              <li>✓ Чиста джерельна вода у всіх чанах</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LocationHeader;
