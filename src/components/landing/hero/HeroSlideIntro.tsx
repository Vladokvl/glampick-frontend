'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { GlamPickLogo } from '@/components/brand/GlamPickLogo';
import { getSlideStyle, DEMO_LOCATION_ID } from './heroConfig';

interface HeroSlideIntroProps {
  progress: number;
  onDiscoverMore: () => void;
}

export function HeroSlideIntro({ progress, onDiscoverMore }: HeroSlideIntroProps) {
  const slideStyle = getSlideStyle(progress, 0.0, 0.02, 0.08, 0.18, true);

  return (
    <div
      style={slideStyle}
      className="absolute inset-0 flex flex-col items-center justify-center px-4 sm:px-6 text-center z-20"
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Чистий логотип у центрі першого екрана (збільшений удвічі) */}
        <div className="flex justify-center pb-2">
          <GlamPickLogo
            variant="full"
            tone="white"
            size="2xl"
            href="/"
            className="drop-shadow-2xl"
          />
        </div>

        {/* Головний заголовок */}
        <h1 className="text-3xl sm:text-5xl lg:text-[4.25rem] font-extrabold tracking-tight text-white leading-[1.06] drop-shadow-md">
          Система бронювань <br />
          <span className="font-serif italic font-semibold text-[#F2D17B] tracking-normal">
            для глемпінгів, різних баз відпочинку
          </span>
        </h1>

        {/* Лаконічний підзаголовок */}
        <p className="text-base sm:text-xl text-stone-200/95 max-w-xl mx-auto font-medium drop-shadow">
          Все, що потрібно — в одному місці.
        </p>

        {/* Основні дії */}
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5">
          <Button
            asChild
            size="lg"
            variant="ochre"
            className="w-full sm:w-auto h-12 px-9 text-sm font-bold rounded-xl shadow-xl cursor-pointer transition-transform active:scale-95"
          >
            <Link href="/register">Спробувати</Link>
          </Button>

          <Button
            asChild
            size="lg"
            variant="outline"
            className="w-full sm:w-auto h-12 px-8 border-white/25 bg-[#141417]/65 hover:bg-[#141417]/85 text-white backdrop-blur-md rounded-xl text-sm font-semibold cursor-pointer transition-all active:scale-95"
          >
            <Link href={`/locations/${DEMO_LOCATION_ID}`} target="_blank">
              Переглянути демо
            </Link>
          </Button>
        </div>

        {/* Кнопка «Дізнатися більше» — запускає той самий проліт крізь будинок і камін */}
        <div className="pt-6">
          <button
            type="button"
            onClick={onDiscoverMore}
            className="group inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#121215]/70 hover:bg-[#18181D]/90 border border-white/15 hover:border-[#F2D17B]/50 text-xs sm:text-sm font-semibold text-stone-200 hover:text-white backdrop-blur-md transition-all cursor-pointer active:scale-95 shadow-lg"
          >
            <span>Дізнатися більше</span>
            <ChevronDown className="w-4 h-4 text-[#F2D17B] transition-transform duration-300 group-hover:translate-y-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
