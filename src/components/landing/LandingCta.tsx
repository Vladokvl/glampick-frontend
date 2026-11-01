'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LandingCta() {
  return (
    <section className="py-20 bg-[#1A1A1E] text-white relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#C09A18]/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white/10 text-[#C09A18] border border-[#C09A18]/30">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Легкий старт для вашого бізнесу</span>
        </div>

        <h2 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
          Готові забути про накладки в чанах та хаос у повідомленнях?
        </h2>

        <p className="text-sm sm:text-base text-stone-300 max-w-2xl mx-auto leading-relaxed">
          Підключіть ваш комплекс до системи GlamPick сьогодні. 0% комісії, автоматичні технічні перерви та зручна мобільна вітрина для ваших гостей.
        </p>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Button
            asChild
            size="lg"
            className="w-full sm:w-auto h-12 px-8 bg-[#C09A18] hover:bg-[#A88410] text-[#1A1A1E] font-extrabold text-xs uppercase tracking-wider rounded-xl gap-2 shadow-lg cursor-pointer"
          >
            <Link href="/register">
              <span>Спробувати безкоштовно</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
            size="lg"
            className="w-full sm:w-auto h-12 px-6 border-white/20 bg-transparent hover:bg-white/10 text-white font-bold text-xs uppercase tracking-wider rounded-xl gap-2 cursor-pointer"
          >
            <Link href="/login">
              <KeyRound className="h-3.5 w-3.5 text-[#C09A18]" />
              <span>Увійти до кабінету хоста</span>
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

export default LandingCta;
