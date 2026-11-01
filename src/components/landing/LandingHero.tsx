'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, Sparkles, ShieldCheck, Clock, Calendar, CheckCircle2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LandingHero() {
  const demoLocationId = 'a8d7b283-ff7a-4c5b-b453-2e9adb30d071';

  return (
    <section className="relative overflow-hidden pt-8 pb-16 sm:pt-14 sm:pb-24 border-b border-[#1A1A1E]/10 bg-gradient-to-b from-[#ECECEE] via-[#F4F4F6] to-[#ECECEE]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Badge */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#1A1A1E] text-white border border-[#1A1A1E]/10 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-[#C09A18] animate-pulse" />
            <span>Спеціалізована SaaS-платформа для глемпінгів і чанів</span>
          </div>
        </div>

        {/* Hero Headings */}
        <div className="text-center max-w-4xl mx-auto space-y-5">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#1A1A1E] leading-[1.08]">
            Керуйте бронюванням глемпінгу без овербукінгу чанів і хаосу в блокнотах
          </h1>

          <p className="text-base sm:text-lg lg:text-xl text-[#1A1A1E]/70 max-w-2xl mx-auto leading-relaxed">
            Єдина система, створена спеціально під специфіку куполів, котеджів та гарячих чанів: автоматичні технічні перерви на злив/розпал, синхронізація спільних купелей та персональна вітрина для ваших гостей без комісій посередників.
          </p>

          {/* CTA Buttons */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="w-full sm:w-auto h-12 px-7 bg-[#C09A18] hover:bg-[#A88410] text-[#1A1A1E] font-extrabold text-sm rounded-xl gap-2 shadow-md cursor-pointer transition-all"
            >
              <Link href="/register">
                <span>Підключити комплекс безкоштовно</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              size="lg"
              className="w-full sm:w-auto h-12 px-6 border-[#1A1A1E]/20 bg-white hover:bg-[#ECECEE] text-[#1A1A1E] font-bold text-sm rounded-xl gap-2 cursor-pointer transition-all"
            >
              <Link href={`/locations/${demoLocationId}`} target="_blank">
                <ExternalLink className="h-4 w-4 text-[#C09A18]" />
                <span>Демо вітрини для гостя</span>
              </Link>
            </Button>
          </div>

          <p className="text-xs text-[#1A1A1E]/50 font-medium">
            Без прив&apos;язки банківської карти • Запуск за 5 хвилин • Тариф Free для старту
          </p>
        </div>

        {/* Stats Ribbon */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
          <div className="p-4 rounded-2xl bg-white border border-[#1A1A1E]/10 shadow-xs text-center">
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[#1A1A1E]">0%</div>
            <div className="text-xs font-semibold text-[#1A1A1E]/60 mt-0.5">Комісії за бронювання</div>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-[#1A1A1E]/10 shadow-xs text-center">
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[#C09A18]">60+ хв</div>
            <div className="text-xs font-semibold text-[#1A1A1E]/60 mt-0.5">Авто-буфер на миття/розпал</div>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-[#1A1A1E]/10 shadow-xs text-center">
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-600">100%</div>
            <div className="text-xs font-semibold text-[#1A1A1E]/60 mt-0.5">Захист від подвійних броней</div>
          </div>
          <div className="p-4 rounded-2xl bg-white border border-[#1A1A1E]/10 shadow-xs text-center">
            <div className="text-2xl sm:text-3xl font-extrabold font-mono text-[#1A1A1E]">&lt; 2 хв</div>
            <div className="text-xs font-semibold text-[#1A1A1E]/60 mt-0.5">Оформлення замовлення гостем</div>
          </div>
        </div>

        {/* Visual Showcase (Mock Workspace) */}
        <div className="mt-14 max-w-5xl mx-auto rounded-3xl border border-[#1A1A1E]/15 bg-[#1A1A1E] p-3 sm:p-5 shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between pb-3 px-2 border-b border-white/10 text-white/50 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/80 inline-block" />
              <span className="w-3 h-3 rounded-full bg-green-500/80 inline-block" />
              <span className="ml-2 font-mono text-[11px] text-stone-300">glampick.ua/dashboard/calendar</span>
            </div>
            <span className="hidden sm:inline font-mono text-[11px] text-[#C09A18]">Живий розклад без накладок</span>
          </div>

          <div className="pt-4 grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Left Mock: Calendar Grid */}
            <div className="lg:col-span-8 bg-[#2D2A26] rounded-2xl p-4 sm:p-5 border border-white/5 space-y-3">
              <div className="flex items-center justify-between text-white text-xs font-bold border-b border-white/10 pb-2.5">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#C09A18]" />
                  <span>Розклад: Карпатський чан №1 та Купол «Панорама»</span>
                </span>
                <span className="text-emerald-400 font-mono">Сьогодні: 3 сеанси</span>
              </div>

              {/* Slot mockup */}
              <div className="space-y-2 pt-1 font-mono text-xs">
                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 text-stone-200">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded bg-[#C09A18] text-[#1A1A1E] font-bold text-[11px]">
                      14:00 - 16:00
                    </span>
                    <span>Сеанс чану на травах (Купол №2)</span>
                  </div>
                  <span className="text-emerald-400 font-bold">Оплачено (2 500 ₴)</span>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#C09A18]/15 border border-[#C09A18]/30 text-[#FFDF79] text-[11px]">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Авто-буфер: 60 хв (Злив води, дезінфекція чаші, розпал дров)</span>
                  </span>
                  <span className="font-sans font-semibold">Слот заблоковано</span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 text-stone-200">
                  <div className="flex items-center gap-3">
                    <span className="px-2 py-0.5 rounded bg-[#C09A18] text-[#1A1A1E] font-bold text-[11px]">
                      17:00 - 19:30
                    </span>
                    <span>Сеанс чану + лавандовий збір (Бронь з вулиці)</span>
                  </div>
                  <span className="text-emerald-400 font-bold">Оплачено (2 900 ₴)</span>
                </div>
              </div>
            </div>

            {/* Right Mock: Guest Mobile Preview */}
            <div className="lg:col-span-4 bg-white rounded-2xl p-4 text-[#1A1A1E] flex flex-col justify-between shadow-lg">
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b border-stone-100 pb-2">
                  <span className="text-xs font-extrabold">Вітрина для Instagram</span>
                  <span className="text-[10px] uppercase font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded">Мобільна</span>
                </div>
                <div className="text-xs space-y-1">
                  <p className="font-bold text-sm">Смерековий Рай</p>
                  <p className="text-[11px] text-stone-500">Поляниця (Буковель)</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#ECECEE] text-xs space-y-1">
                  <div className="flex justify-between font-bold">
                    <span>Чан на дровах (120 хв)</span>
                    <span className="font-mono">2 200 ₴</span>
                  </div>
                  <p className="text-[10px] text-stone-500">+ Карпатські збори та віник</p>
                </div>
              </div>

              <div className="pt-3">
                <Button
                  asChild
                  size="sm"
                  className="w-full bg-[#1A1A1E] text-white hover:bg-[#2D2A26] rounded-xl text-xs font-bold"
                >
                  <Link href={`/locations/${demoLocationId}`} target="_blank">
                    <span>Відкрити зразок</span>
                    <ExternalLink className="h-3 w-3 ml-1 text-[#C09A18]" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LandingHero;
