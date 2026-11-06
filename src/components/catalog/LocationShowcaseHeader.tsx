'use client';

import React from 'react';
import Link from 'next/link';
import { Phone, CalendarCheck, MapPin, Sparkles } from 'lucide-react';
import { Location } from '@/lib/types';
import { Button } from '@/components/ui/button';

interface LocationShowcaseHeaderProps {
  location: Location;
  accommodationsCount: number;
  servicesCount: number;
}

export function LocationShowcaseHeader({
  location,
  accommodationsCount,
  servicesCount,
}: LocationShowcaseHeaderProps) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1A1A1E]/10 bg-white/95 backdrop-blur-md shadow-xs">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Location Brand / Title */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <span className="text-base sm:text-lg font-extrabold tracking-tight text-[#1A1A1E]">
              {location.name}
            </span>
            {location.city && (
              <span className="flex items-center gap-1 text-[11px] font-semibold text-[#1A1A1E]/50 truncate max-w-[200px] sm:max-w-none">
                <MapPin className="w-3 h-3 text-[#C09A18] shrink-0" />
                <span>{location.city}</span>
              </span>
            )}
          </div>
        </div>

        {/* Anchor Navigation */}
        <nav className="hidden md:flex items-center gap-6 text-xs font-bold uppercase tracking-wider text-[#1A1A1E]/70">
          <button
            type="button"
            onClick={() => scrollTo('about')}
            className="transition-colors hover:text-[#C09A18] cursor-pointer"
          >
            Про комплекс
          </button>
          {accommodationsCount > 0 && (
            <button
              type="button"
              onClick={() => scrollTo('accommodations')}
              className="flex items-center gap-1 transition-colors hover:text-[#C09A18] cursor-pointer"
            >
              <span>Проживання</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#ECECEE] text-[#1A1A1E] font-bold">
                {accommodationsCount}
              </span>
            </button>
          )}
          {servicesCount > 0 && (
            <button
              type="button"
              onClick={() => scrollTo('services')}
              className="flex items-center gap-1 transition-colors hover:text-[#C09A18] cursor-pointer"
            >
              <span>Чани та СПА</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-[#ECECEE] text-[#1A1A1E] font-bold">
                {servicesCount}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => scrollTo('rules')}
            className="transition-colors hover:text-[#C09A18] cursor-pointer"
          >
            Правила та контакти
          </button>
        </nav>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          {location.phone && (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="inline-flex items-center gap-1.5 border-[#1A1A1E]/15 hover:border-[#C09A18] text-[#1A1A1E] rounded-xl text-xs font-semibold px-2.5 sm:px-3 cursor-pointer"
            >
              <a href={`tel:${location.phone}`} title={`Зателефонувати: ${location.phone}`}>
                <Phone className="h-3.5 w-3.5 text-[#C09A18]" />
                <span className="hidden sm:inline tabular-nums">{location.phone}</span>
              </a>
            </Button>
          )}

          <Button
            type="button"
            onClick={() => scrollTo(accommodationsCount > 0 ? 'accommodations' : 'services')}
            size="sm"
            className="gap-1.5 bg-[#C09A18] hover:bg-[#A88410] text-[#1A1A1E] font-bold text-xs rounded-xl shadow-xs cursor-pointer"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            <span>Забронювати</span>
          </Button>
        </div>
      </div>
    </header>
  );
}

export default LocationShowcaseHeader;
