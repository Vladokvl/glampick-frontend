'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Clock, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';
import { Service } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { formatPrice, formatDuration } from '@/lib/utils';
import { getCategoryBadge } from '@/app/(host)/dashboard/services/components/services.helpers';
import { CardPhotoSlider } from '@/components/common/CardPhotoSlider';

interface ServicesSectionProps {
  services: Service[];
  locationId: string;
}

export function ServicesSection({ services, locationId }: ServicesSectionProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  if (!services || services.length === 0) return null;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="services" className="mt-16 scroll-mt-24">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#1A1A1E]/10 mb-8">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C09A18] mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Оздоровлення та релакс</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1A1A1E]">
            Гарячі чани, сауни та СПА-послуги
          </h2>
        </div>
        <p className="text-xs text-[#1A1A1E]/60 tabular-nums">
          Погодинні сеанси з чистою водою та підготовкою
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((srv) => {
          const categoryBadge = getCategoryBadge(srv.category);
          const price = srv.basePrice ?? srv.price ?? 0;
          const duration = srv.durationMinutes || 120;
          const imageUrl = srv.images?.[0];

          return (
            <div
              key={srv.id}
              className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#1A1A1E]/10 bg-white hover:border-[#C09A18] hover:shadow-lg transition-all duration-300"
            >
              {/* Photo Slider & Badges */}
              <CardPhotoSlider
                images={srv.images}
                title={srv.name}
                aspectClass="h-48"
                badge={
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border backdrop-blur-md shadow-xs ${categoryBadge.className}`}
                    >
                      {categoryBadge.dotClassName && (
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${categoryBadge.dotClassName}`} />
                      )}
                      <span>{categoryBadge.label}</span>
                    </span>

                    {srv.isStandalone && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#1A1A1E]/90 text-[#C09A18] border border-[#C09A18]/30 backdrop-blur-md">
                        Без проживання
                      </span>
                    )}
                  </div>
                }
              >
                <div className="flex items-end justify-between text-white">
                  <div>
                    <span className="text-[11px] font-medium text-stone-300 uppercase tracking-wider block">
                      Вартість сеансу
                    </span>
                    <span className="text-2xl font-extrabold font-mono tracking-tight tabular-nums">
                      {formatPrice(price)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-xs bg-[#1A1A1E]/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-white font-medium">
                    <Clock className="w-3.5 h-3.5 text-[#C09A18]" />
                    <span>{formatDuration(duration)}</span>
                  </div>
                </div>
              </CardPhotoSlider>

              {/* Body */}
              <div className="flex flex-1 flex-col p-6 space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-[#1A1A1E] group-hover:text-[#C09A18] transition-colors">
                    {srv.name}
                  </h3>
                  {srv.description && (
                    <div className="mt-2 space-y-1">
                      <p
                        className={`text-xs text-[#1A1A1E]/70 leading-relaxed transition-all ${
                          !expandedIds[srv.id] ? 'line-clamp-3' : ''
                        }`}
                      >
                        {srv.description}
                      </p>
                      {srv.description.length > 120 && (
                        <button
                          type="button"
                          onClick={() => toggleExpand(srv.id)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C09A18] hover:text-[#8C6D0F] transition-colors cursor-pointer"
                        >
                          <span>{expandedIds[srv.id] ? 'Згорнути' : 'Читати далі'}</span>
                          {expandedIds[srv.id] ? (
                            <ChevronUp className="w-3 h-3" />
                          ) : (
                            <ChevronDown className="w-3 h-3" />
                          )}
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Extra hour fee */}
                {srv.pricePerExtraHour > 0 && (
                  <div className="text-xs text-[#1A1A1E]/80 bg-[#ECECEE]/40 px-3 py-2 rounded-xl flex items-center justify-between">
                    <span className="text-[#1A1A1E]/60">Додаткова година:</span>
                    <span className="font-bold font-mono">+{formatPrice(srv.pricePerExtraHour)}</span>
                  </div>
                )}

                {/* Add-ons preview */}
                {srv.options && srv.options.length > 0 && (
                  <div className="pt-2 border-t border-[#1A1A1E]/10 space-y-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#1A1A1E]/50 block">
                      Доступні заварки та опції:
                    </span>
                    <ul className="space-y-1 text-xs text-[#1A1A1E]/80">
                      {srv.options.slice(0, 3).map((opt) => (
                        <li key={opt.id} className="flex items-center justify-between">
                          <span className="truncate">• {opt.name}</span>
                          <span className="font-mono font-bold text-[#1A1A1E] shrink-0">
                            +{formatPrice(opt.price)}
                          </span>
                        </li>
                      ))}
                      {srv.options.length > 3 && (
                        <li className="text-[11px] text-[#C09A18] font-medium">
                          + ще {srv.options.length - 3} опції при бронюванні
                        </li>
                      )}
                    </ul>
                  </div>
                )}

                {/* Button */}
                <div className="pt-3">
                  <Button
                    asChild
                    className="w-full h-11 bg-[#1A1A1E] hover:bg-[#2D2A26] text-white hover:text-[#C09A18] font-bold text-xs uppercase tracking-wider rounded-xl gap-2 shadow-xs cursor-pointer transition-colors"
                  >
                    <Link href={`/book/service/${srv.id}?locationId=${locationId}`}>
                      <span>Обрати час сеансу</span>
                      <ArrowUpRight className="h-4 w-4 text-[#C09A18]" />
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

export default ServicesSection;
