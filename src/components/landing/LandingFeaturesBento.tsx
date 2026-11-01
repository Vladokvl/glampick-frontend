'use client';

import React from 'react';
import {
  CalendarDays,
  Smartphone,
  Sliders,
  DollarSign,
  ShieldCheck,
  Zap,
  TrendingUp,
  Flame,
} from 'lucide-react';

export function LandingFeaturesBento() {
  return (
    <section id="features" className="py-20 border-b border-[#1A1A1E]/10 bg-[#ECECEE]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
          <div className="text-xs font-bold uppercase tracking-wider text-[#C09A18]">
            Функціонал системи
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1E] tracking-tight">
            Все необхідне для щоденної роботи без головного болю
          </h2>
          <p className="text-sm sm:text-base text-[#1A1A1E]/70 leading-relaxed">
            Повний набір інструментів хоста, зібраний в єдиному інтуїтивному кабінеті, оптимізованому для смартфонів, планшетів та комп&apos;ютерів.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Bento Item 1 (8 cols): Interactive Calendar */}
          <div className="md:col-span-8 rounded-3xl border border-[#1A1A1E]/10 bg-white p-7 sm:p-9 shadow-xs hover:border-[#C09A18] transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#1A1A1E] text-[#C09A18] flex items-center justify-center">
                <CalendarDays className="w-5 h-5" />
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#1A1A1E]">
                Гібридна шахматка: доба + погодинні слоти
              </h3>
              <p className="text-xs sm:text-sm text-[#1A1A1E]/70 leading-relaxed max-w-xl">
                Більше не потрібно вести окремий зошит на будиночки і ще один на чан. Бачте зайнятість усього комплексу на одному екрані. Створюйте ручні броні в один клік, коли гості телефонують особисто.
              </p>
            </div>

            {/* Visual simulation */}
            <div className="mt-6 p-4 rounded-2xl bg-[#ECECEE]/40 border border-[#1A1A1E]/5 grid grid-cols-3 gap-3 text-xs font-mono">
              <div className="p-3 bg-white rounded-xl border border-[#1A1A1E]/10">
                <span className="text-[10px] text-stone-500 uppercase block">Купол №1</span>
                <span className="font-bold text-emerald-700">Зайнято (1-3 лист.)</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-[#1A1A1E]/10">
                <span className="text-[10px] text-stone-500 uppercase block">Лісовий чан</span>
                <span className="font-bold text-[#C09A18]">18:00 (Оплачено)</span>
              </div>
              <div className="p-3 bg-white rounded-xl border border-[#1A1A1E]/10">
                <span className="text-[10px] text-stone-500 uppercase block">Купол №2</span>
                <span className="font-bold text-stone-400">Вільний слот</span>
              </div>
            </div>
          </div>

          {/* Bento Item 2 (4 cols): White-label Link */}
          <div className="md:col-span-4 rounded-3xl border border-[#1A1A1E]/10 bg-white p-7 sm:p-9 shadow-xs hover:border-[#C09A18] transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#1A1A1E] text-[#C09A18] flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-[#1A1A1E]">
                Пряме посилання для Instagram Taplink
              </h3>
              <p className="text-xs text-[#1A1A1E]/70 leading-relaxed">
                Ваша власна біла сторінка без логотипів агрегаторів і без списку ваших конкурентів. Гість одразу бачить фото ваших чанів і вільні дати.
              </p>
            </div>
            <div className="mt-6 p-3 rounded-xl bg-[#1A1A1E] text-white text-xs font-mono flex items-center justify-between">
              <span className="truncate text-[#C09A18]">glampick.ua/locations/ваша-локація</span>
              <span className="text-[10px] text-stone-400 shrink-0">Копіювати</span>
            </div>
          </div>

          {/* Bento Item 3 (4 cols): Dynamic pricing */}
          <div className="md:col-span-4 rounded-3xl border border-[#1A1A1E]/10 bg-white p-7 sm:p-9 shadow-xs hover:border-[#C09A18] transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#1A1A1E] text-[#C09A18] flex items-center justify-center">
                <TrendingUp className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-[#1A1A1E]">
                Гнучкі ціни вихідного дня та свят
              </h3>
              <p className="text-xs text-[#1A1A1E]/70 leading-relaxed">
                Налаштовуйте вищі тарифи на п&apos;ятницю-неділю, новорічні сезони та автоматичні знижки при тривалому бронюванні від 3+ діб.
              </p>
            </div>
          </div>

          {/* Bento Item 4 (4 cols): Herb Add-ons */}
          <div className="md:col-span-4 rounded-3xl border border-[#1A1A1E]/10 bg-white p-7 sm:p-9 shadow-xs hover:border-[#C09A18] transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#1A1A1E] text-[#C09A18] flex items-center justify-center">
                <Flame className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-[#1A1A1E]">
                Збори трав, віники та доп-послуги
              </h3>
              <p className="text-xs text-[#1A1A1E]/70 leading-relaxed">
                Збільшуйте середній чек відпочинку: гість сам обирає хвойні чи лавандові настої, дубові віники, кальяни або оренду халатів під час чекауту.
              </p>
            </div>
          </div>

          {/* Bento Item 5 (4 cols): Direct Payments */}
          <div className="md:col-span-4 rounded-3xl border border-[#1A1A1E]/10 bg-white p-7 sm:p-9 shadow-xs hover:border-[#C09A18] transition-all flex flex-col justify-between">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#1A1A1E] text-[#C09A18] flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-[#1A1A1E]">
                Пряма оплата або завдаток
              </h3>
              <p className="text-xs text-[#1A1A1E]/70 leading-relaxed">
                Вкажіть бажаний відсоток передоплати (наприклад, 30% або 50%). Гість оплачує онлайн, а кошти йдуть прямо на ваш рахунок або ФОП.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LandingFeaturesBento;
