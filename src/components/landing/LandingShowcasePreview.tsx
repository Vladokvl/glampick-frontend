'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { DEMO_LOCATION_ID } from './hero/heroConfig';

const GUEST_STEPS = [
  {
    step: '01',
    time: '00:10 с',
    title: 'Перехід із соцмереж, реклами або Google Maps',
    text: 'Сторінка вашої бази миттєво відкривається у смартфоні без завантаження додатків, реєстрацій та паролів.',
  },
  {
    step: '02',
    time: '00:25 с',
    title: 'Вибір вільного будиночка та часу додаткових локацій',
    text: 'Гість бачить реальну картину вільних дат і доступні погодинні вікна в СПА-зоні чи альтанці вже з урахуванням перерв на підготовку.',
  },
  {
    step: '03',
    time: '00:45 с',
    title: 'Додавання послуг і прозорий розрахунок суми',
    text: 'Система автоматично рахує будні та вихідні дні, кількість гостей і обрані додатки — без очікування відповіді адміністратора.',
  },
  {
    step: '04',
    time: '01:00 хв',
    title: 'Оплата завдатку та готовий квиток із маршрутом до бази',
    text: 'Після оплати гість одразу отримує підтвердження з точкою заїзду на карті, правилами відпочинку та контактами рецепції.',
  },
];

export function LandingShowcasePreview() {
  return (
    <section
      id="showcase"
      className="py-24 sm:py-32 bg-[#F6F4EF] text-[#161618] border-b border-[#161618]/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Ліва колонка: шлях гостя по секундах */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <div className="text-xs font-mono uppercase tracking-widest text-[#8C6D0F]">
                03 / Як виглядає бронювання очима ваших гостей
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-[#161618] tracking-tight leading-[1.08]">
                Від першого кліку до оплаченої броні —{' '}
                <span className="font-serif italic font-semibold text-[#8C6D0F]">
                  рівно за одну хвилину
                </span>
              </h2>
              <p className="text-sm sm:text-base text-[#161618]/75 leading-relaxed max-w-2xl">
                Замість нескінченних повідомлень «скиньте прайс» та «чи вільно на суботу», гість потрапляє на охайну вітрину вашої бази відпочинку, де все зрозуміло з першого погляду.
              </p>
            </div>

            {/* Покроковий процес */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {GUEST_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="p-5 rounded-2xl bg-[#FDFCFA] border border-[#161618]/10 space-y-2"
                >
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="font-bold text-[#8C6D0F]">КРОК {item.step}</span>
                    <span className="text-[#161618]/50">{item.time}</span>
                  </div>
                  <h3 className="text-base font-extrabold text-[#161618] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#161618]/70 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <Button
                asChild
                className="h-12 px-7 bg-[#161618] hover:bg-[#27272B] text-white font-bold text-sm rounded-xl shadow-sm cursor-pointer"
              >
                <Link href={`/locations/${DEMO_LOCATION_ID}`} target="_blank">
                  Переглянути демо-сторінку бази
                </Link>
              </Button>
              <span className="text-xs font-mono text-[#161618]/60">
                Відкриється живий приклад вітрини комплексу в новій вкладці
              </span>
            </div>
          </div>

          {/* Права колонка: детальний інтерфейс мобільної вітрини */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-sm rounded-[2.5rem] border-[7px] border-[#161618] bg-[#161618] p-2.5 shadow-2xl">
              <div className="w-24 h-3.5 bg-black rounded-full mx-auto mb-2.5" />

              <div className="rounded-[1.9rem] bg-[#F6F4EF] p-4 space-y-4 text-[#161618]">
                {/* Шапка локації */}
                <div className="flex items-center justify-between border-b border-[#161618]/10 pb-3">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-[#8C6D0F] block">
                      Заміський комплекс • Карпати
                    </span>
                    <span className="font-extrabold text-base text-[#161618]">
                      Смерековий Спокій
                    </span>
                  </div>
                  <span className="font-mono text-[11px] font-bold bg-[#161618] text-[#F2D17B] px-2.5 py-1 rounded-md">
                    14 – 16 лист.
                  </span>
                </div>

                {/* Обраний будиночок */}
                <div className="rounded-xl overflow-hidden bg-white border border-[#161618]/10">
                  <div className="aspect-[16/9] bg-stone-200 relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/hero-frames-seedance/frame_0060.webp"
                      alt="Лісовий котедж із панорамною терасою"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded bg-[#161618]/85 text-white font-mono font-bold text-[10px]">
                      Лісове шале з терасою • 3 800 ₴ / доба
                    </div>
                  </div>
                </div>

                {/* Вибір часу СПА-зони */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">Вечірня СПА-зона (15 лист.):</span>
                    <span className="font-mono text-[10px] text-[#8C6D0F]">+2 200 ₴</span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5 font-mono text-[10px]">
                    <div className="p-2 rounded-lg bg-stone-200/70 text-stone-400 text-center line-through">
                      16:00–18:00
                    </div>
                    <div className="p-2 rounded-lg bg-[#C09A18]/15 border border-dashed border-[#C09A18]/40 text-[#8C6D0F] text-center">
                      18:00 Підготовка
                    </div>
                    <div className="p-2 rounded-lg bg-[#161618] text-[#F2D17B] font-bold text-center">
                      19:00–21:00 ✓
                    </div>
                  </div>
                </div>

                {/* Додатки */}
                <div className="p-3 rounded-xl bg-white border border-[#161618]/10 flex items-center justify-between text-xs">
                  <span className="font-medium">✓ Сніданки та дрова для вогнища</span>
                  <span className="font-mono font-bold text-[#8C6D0F]">+600 ₴</span>
                </div>

                {/* Кнопка оплати */}
                <div className="p-3.5 bg-[#161618] text-white rounded-xl flex items-center justify-between text-xs font-bold">
                  <span>Сплатити завдаток (50%)</span>
                  <span className="font-mono text-[#F2D17B]">5 200 ₴ →</span>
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
