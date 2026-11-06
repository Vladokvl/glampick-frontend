'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface FaqItem {
  num: string;
  q: string;
  a: string;
}

const FAQS: FaqItem[] = [
  {
    num: '01',
    q: 'Чи підійде система, якщо в нас класична база відпочинку або котеджі, а не глемпінг?',
    a: 'Так, система створена для будь-яких форматів заміського відпочинку: баз біля лісу чи озера, котеджних містечок, еко-садиб, шале, комплексів із лазнями, чанами, басейнами чи альтанками, а також глемпінгів.',
  },
  {
    num: '02',
    q: 'Що робити, якщо частина гостей бронює по телефону або пише у Viber?',
    a: 'У кабінеті адміністратора є швидке додавання броні вручну за два кліки. Ви обираєте потрібний будиночок чи погодинну локацію, вводите контакт гостя — і ці дати миттєво закриваються на вашій онлайн-вітрині, щоб уникнути подвійного запису.',
  },
  {
    num: '03',
    q: 'Як поєднати добове проживання та погодинну оренду лазні, купелі чи альтанки?',
    a: 'Ви можете створювати як добові об’єкти (будиночки, номери), так і погодинні локації зі своїм графіком роботи й автоматичною перервою на прибирання. Гості можуть замовити їх разом із проживанням або забронювати окремо на кілька годин.',
  },
  {
    num: '04',
    q: 'Куди надходять гроші від гостей і чи бере GlamPick комісію?',
    a: 'Усі оплати надходять напряму на ваш рахунок ФОП. Сервіс не бере жодних відсотків із ваших бронювань (0% комісії). Ви самі встановлюєте розмір обов’язкового завдатку — наприклад, 30%, 50% або повну оплату.',
  },
  {
    num: '05',
    q: 'Чи потрібен адміністратору комп’ютер для щоденної роботи?',
    a: 'Ні, вся панель управління адаптована під смартфон. Власник і адміністратор можуть перевіряти заїзди, бачити замовлені додаткові послуги та вносити телефонні броні прямо з телефона.',
  },
  {
    num: '06',
    q: 'Скільки часу займає налаштування бази відпочинку?',
    a: 'Перший запуск займає 10–15 хвилин: ви додаєте назву комплексу, фото будиночків та послуг, вказуєте тарифи буднів і вихідних — і одразу отримуєте готове посилання для Instagram, TikTok, Facebook чи Google Maps.',
  },
];

export function LandingFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section id="faq" className="py-24 sm:py-32 bg-[#F6F4EF] text-[#161618] border-b border-[#161618]/10 scroll-mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Ліва колонка */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
            <div className="text-xs font-mono uppercase tracking-widest text-[#8C6D0F]">
              04 / Відповіді на часті запитання власників
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-[#161618] tracking-tight leading-[1.08]">
              Усе про запуск та{' '}
              <span className="font-serif italic font-semibold text-[#8C6D0F]">
                щоденну роботу вашої бази
              </span>
            </h2>
            <p className="text-sm text-[#161618]/75 leading-relaxed">
              Маєте власну специфіку розкладу, сезонності чи додаткових послуг? Створіть безкоштовний кабінет — ми допоможемо налаштувати систему під вашу локацію.
            </p>
            <div className="pt-2">
              <Link
                href="/register"
                className="inline-block text-xs font-mono font-bold uppercase tracking-wider text-[#161618] underline underline-offset-4 decoration-[#C09A18] hover:text-[#8C6D0F] transition-colors"
              >
                Спробувати безкоштовно →
              </Link>
            </div>
          </div>

          {/* Права колонка: акордеон */}
          <div className="lg:col-span-7 divide-y divide-[#161618]/12 border-y border-[#161618]/12">
            {FAQS.map((faq, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={faq.num} className="py-5 sm:py-6">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="w-full text-left flex items-start justify-between gap-6 cursor-pointer group"
                  >
                    <div className="flex items-baseline gap-4">
                      <span className="font-mono text-xs font-bold text-[#8C6D0F] shrink-0">
                        {faq.num}
                      </span>
                      <span className="font-extrabold text-base sm:text-lg text-[#161618] group-hover:text-[#8C6D0F] transition-colors">
                        {faq.q}
                      </span>
                    </div>
                    <span className="font-mono text-lg font-light text-[#8C6D0F] shrink-0 select-none">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="mt-3 pl-8 sm:pl-9 pr-4 text-xs sm:text-sm text-[#161618]/75 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default LandingFaq;
