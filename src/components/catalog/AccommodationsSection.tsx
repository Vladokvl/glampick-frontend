'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Users, Home } from 'lucide-react';
import { Accommodation } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import { CardPhotoSlider } from '@/components/common/CardPhotoSlider';

interface AccommodationsSectionProps {
  accommodations: Accommodation[];
  locationId: string;
}

export function AccommodationsSection({
  accommodations,
  locationId,
}: AccommodationsSectionProps) {
  if (!accommodations || accommodations.length === 0) return null;

  return (
    <section id="accommodations" className="mt-16 scroll-mt-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#1A1A1E]/10 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C09A18] mb-1">
            <Home className="w-3.5 h-3.5" />
            <span>Проживання</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1A1A1E]">
            Помешкання та котеджі
          </h2>
        </div>
        <p className="text-xs text-[#1A1A1E]/60 tabular-nums">
          Доступно варіантів: <strong className="text-[#1A1A1E]">{accommodations.length}</strong>
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {accommodations.map((acc) => {
          const effectivePrice = acc.pricePerNight ?? 0;
          const weekendPrice = acc.weekendPrice ?? effectivePrice;

          return (
            <div
              key={acc.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#1A1A1E]/10 bg-white hover:border-[#C09A18] hover:shadow-lg transition-all duration-300"
            >
              {/* Photo Slider & Badges */}
              <CardPhotoSlider
                images={acc.images}
                title={acc.name}
                aspectClass="aspect-[16/10]"
                badge={
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#1A1A1E]/90 text-white border border-white/20 backdrop-blur-md shadow-xs">
                    <Users className="w-3.5 h-3.5 text-[#C09A18]" />
                    <span>до {acc.capacityMax || 2} гостей</span>
                  </span>
                }
              >
                <div className="flex items-end justify-between text-white">
                  <div>
                    <span className="text-[11px] font-medium text-stone-300 uppercase tracking-wider block">
                      Вартість за добу
                    </span>
                    <span className="text-2xl font-extrabold font-mono tracking-tight tabular-nums">
                      {formatPrice(effectivePrice)}
                    </span>
                    <span className="text-xs text-stone-300 ml-1">
                      (включено {acc.capacityIncluded || 2} ос.)
                    </span>
                  </div>
                  {weekendPrice !== effectivePrice && (
                    <span className="text-xs font-semibold px-2 py-1 rounded-md bg-[#1A1A1E]/80 border border-white/10 tabular-nums">
                      Вихідні: {formatPrice(weekendPrice)}
                    </span>
                  )}
                </div>
              </CardPhotoSlider>

              {/* Details */}
              <div className="flex flex-1 flex-col p-6 space-y-4">
                <div>
                  <h3 className="text-xl font-bold text-[#1A1A1E] group-hover:text-[#C09A18] transition-colors">
                    {acc.name}
                  </h3>
                  {acc.description && (
                    <p className="mt-2 text-xs text-[#1A1A1E]/70 leading-relaxed line-clamp-3">
                      {acc.description}
                    </p>
                  )}
                </div>

                {/* Specs ledger */}
                <dl className="grid grid-cols-3 gap-2 border-y border-[#1A1A1E]/10 py-3 text-xs tabular-nums bg-[#ECECEE]/40 rounded-xl px-3">
                  <div>
                    <dt className="text-[11px] text-[#1A1A1E]/50">Макс. гостей</dt>
                    <dd className="mt-0.5 font-bold text-[#1A1A1E]">
                      {acc.capacityMax || 2} особи
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#1A1A1E]/50">Дод. гість</dt>
                    <dd className="mt-0.5 font-bold text-[#1A1A1E]">
                      +{formatPrice(acc.extraGuestFee || 0)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-[#1A1A1E]/50">Заїзд / Виїзд</dt>
                    <dd className="mt-0.5 font-bold text-[#1A1A1E]">
                      {acc.checkInTime || '15:00'} – {acc.checkOutTime || '12:00'}
                    </dd>
                  </div>
                </dl>

                {/* Booking Button */}
                <div className="pt-1 flex items-center justify-end">
                  <Button
                    asChild
                    className="w-full sm:w-auto h-11 px-6 bg-[#C09A18] hover:bg-[#A88410] text-[#1A1A1E] font-bold text-xs uppercase tracking-wider rounded-xl gap-2 shadow-xs cursor-pointer"
                  >
                    <Link href={`/book/cottage/${acc.id}?locationId=${locationId}`}>
                      <span>Обрати дати проживання</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default AccommodationsSection;
