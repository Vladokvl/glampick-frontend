'use client';

import React from 'react';
import Link from 'next/link';
import { Smartphone, ExternalLink, Check, Sparkles, Shield, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LandingShowcasePreview() {
  const demoLocationId = 'a8d7b283-ff7a-4c5b-b453-2e9adb30d071';

  return (
    <section id="showcase" className="py-20 border-b border-[#1A1A1E]/10 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Text */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C09A18]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Вітрина для ваших клієнтів</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1E] tracking-tight leading-tight">
              Ваш персональний мікросайт, оптимізований під мобільні
            </h2>

            <p className="text-sm sm:text-base text-[#1A1A1E]/70 leading-relaxed">
              Коли гість переходить за вашим посиланням з Instagram чи реклами, він потрапляє на елегантну, швидку сторінку саме вашого комплексу. Жодних логотипів чужих брендів на пів екрана — лише ваші будиночки, фото чанів та живий розклад.
            </p>

            <ul className="space-y-3 text-xs sm:text-sm text-[#1A1A1E]/80">
              <li className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </div>
                <span>Завантажується за частки секунди навіть на слабкому 4G у горах</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </div>
                <span>Гість бачить точну вартість з урахуванням вихідних та додаткових людей</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </div>
                <span>Можливість замовити чан як з проживанням, так і погодинно «з вулиці»</span>
              </li>
              <li className="flex items-center gap-2.5">
                <div className="w-5 h-5 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3" />
                </div>
                <span>Електронний квиток з GPS-маршрутом та контактами після підтвердження</span>
              </li>
            </ul>

            <div className="pt-2">
              <Button
                asChild
                className="h-12 px-6 bg-[#1A1A1E] hover:bg-[#2D2A26] text-white font-bold text-xs uppercase tracking-wider rounded-xl gap-2 shadow-sm cursor-pointer"
              >
                <Link href={`/locations/${demoLocationId}`} target="_blank">
                  <span>Відкрити живу вітрину локації</span>
                  <ExternalLink className="h-4 w-4 text-[#C09A18]" />
                </Link>
              </Button>
            </div>
          </div>

          {/* Right Mobile Visual */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="relative w-full max-w-sm rounded-[2.5rem] border-[8px] border-[#1A1A1E] bg-[#ECECEE] p-3 shadow-2xl">
              {/* Notch */}
              <div className="w-32 h-4 bg-[#1A1A1E] rounded-full mx-auto mb-3" />

              {/* Screen Content */}
              <div className="rounded-2xl bg-white p-4 space-y-4 shadow-sm text-xs border border-stone-200">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="font-extrabold text-sm text-[#1A1A1E]">Смерековий Рай</span>
                  <span className="text-[10px] font-bold text-[#C09A18] bg-[#C09A18]/15 px-2 py-0.5 rounded-md">
                    Поляниця
                  </span>
                </div>

                <div className="rounded-xl overflow-hidden aspect-video bg-stone-200 relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1587061949409-02df41d5e562?q=80&w=800"
                    alt="Купол"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-[#1A1A1E]/80 text-white font-bold text-[10px]">
                    Від 2 500 ₴ / доба
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="font-bold text-[#1A1A1E] block">Популярні сеанси:</span>
                  <div className="p-2.5 rounded-xl bg-[#ECECEE]/50 border border-stone-200 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-[11px]">Річковий чан №2</div>
                      <div className="text-[10px] text-stone-500">120 хв • Трави та купіль</div>
                    </div>
                    <span className="font-mono font-bold text-[#C09A18]">2 200 ₴</span>
                  </div>
                </div>

                <div className="p-3 bg-[#1A1A1E] text-white rounded-xl text-center font-bold text-xs shadow-xs">
                  Забронювати в 1 клік
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LandingShowcasePreview;
