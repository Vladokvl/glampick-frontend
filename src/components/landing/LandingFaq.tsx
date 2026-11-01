'use client';

import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export function LandingFaq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Скільки часу займає налаштування комплексу?',
      a: 'У середньому від 5 до 10 хвилин. Ви вказуєте назву локації, додаєте назви будиночків та чанів, завантажуєте фотографії та вказуєте ціни. Посилання на вітрину готове одразу — ви можете одразу вставити його в Instagram.',
    },
    {
      q: 'Чи потрібні програмісти або технічні знання?',
      a: 'Ні, жодного рядка коду. Інтерфейс створений максимально зрозумілим: як заповнення звичайної анкети або додавання товарів у маркетплейс.',
    },
    {
      q: 'Куди надходять гроші від бронювань?',
      a: 'Гроші надходять безпосередньо вам. Ви можете вказати розмір онлайн-завдатку (наприклад, 30% або 50%) або повну оплату. GlamPick не є посередником у коштах і не бере відсотків з чека.',
    },
    {
      q: 'Що робити, якщо постійні гості дзвонять по телефону або пишуть у Viber?',
      a: 'У кабінеті хоста є кнопка швидкого створення ручного замовлення. Ви обираєте потрібний будиночок чи слот чану та вписуєте ім’я гостя — слот миттєво стає зайнятим на вашій вітрині.',
    },
    {
      q: 'Як саме працює захист від овербукінгу спільних чанів?',
      a: 'У нас реалізовано механізм Shared Asset (Спільний фізичний ресурс). Наприклад, якщо «Чан на дровах» прив’язаний до трьох куполів, як тільки один із них бронює цей час, система автоматично приховує або блокує цей слот для інших.',
    },
  ];

  return (
    <section className="py-20 border-b border-[#1A1A1E]/10 bg-white">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C09A18]">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Відповіді на запитання</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1E] tracking-tight">
            Часті запитання власників локацій
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="rounded-2xl border border-[#1A1A1E]/10 bg-[#ECECEE]/30 overflow-hidden transition-all"
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 font-bold text-sm sm:text-base text-[#1A1A1E] cursor-pointer hover:text-[#C09A18] transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#C09A18] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-xs sm:text-sm text-[#1A1A1E]/70 leading-relaxed border-t border-[#1A1A1E]/5 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default LandingFaq;
