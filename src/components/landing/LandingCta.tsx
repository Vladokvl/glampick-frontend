'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { DEMO_LOCATION_ID } from './hero/heroConfig';

export function LandingCta() {
  return (
    <section className="py-20 sm:py-28 bg-[#F6F4EF] px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl rounded-3xl bg-[#141417] text-white overflow-hidden relative border border-[#161618]">
        {/* Фоновий кадр каміна з м'яким затемненням */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hero-frames-seedance/frame_0170.webp"
          alt="Теплий вечір у заміському будиночку"
          className="absolute inset-0 w-full h-full object-cover opacity-28 pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#141417] via-[#141417]/90 to-[#141417]/70 pointer-events-none" />

        <div className="relative z-10 p-8 sm:p-14 lg:p-20 max-w-3xl space-y-6">
          <div className="text-xs font-mono uppercase tracking-widest text-[#F2D17B]">
            06 / Запуск вашої бази за 10 хвилин
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
            Перетворіть запити із соцмереж на оплачені бронювання.{' '}
            <span className="font-serif italic font-semibold text-[#F2D17B]">
              Спробуйте на своїй базі вже сьогодні.
            </span>
          </h2>

          <p className="text-sm sm:text-base text-stone-300 leading-relaxed max-w-2xl">
            До трьох об’єктів на локації — безкоштовно назавжди. Жодних комісій із ваших гостей і жодних складних налаштувань.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
            <Button
              asChild
              size="lg"
              variant="ochre"
              className="h-12 px-8 text-sm font-bold rounded-xl shadow-lg cursor-pointer"
            >
              <Link href="/register">Спробувати безкоштовно</Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-12 px-7 border-white/25 bg-white/5 hover:bg-white/15 text-white font-semibold text-sm rounded-xl cursor-pointer"
            >
              <Link href={`/locations/${DEMO_LOCATION_ID}`} target="_blank">
                Переглянути демо
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LandingCta;
