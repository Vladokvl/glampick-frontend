'use client';

import React from 'react';
import Link from 'next/link';
import { Check, Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LandingPricing() {
  const plans = [
    {
      name: 'FREE',
      price: '0 ₴',
      period: 'назавжди',
      badge: 'Для старту',
      description: 'Ідеально для одного купола або невеликого чанного комплексу на старті.',
      features: [
        'До 3 об’єктів (куполи, котеджі чи чани)',
        '0% комісії з бронювань',
        'Персональна мобільна вітрина для Instagram',
        'Авто-буфери на розпал та миття купелі',
        'Базовий календар зайнятості',
        'Прямі розрахунки з гостем',
      ],
      ctaText: 'Розпочати безкоштовно',
      ctaHref: '/register',
      isPopular: false,
    },
    {
      name: 'PRO',
      price: '790 ₴',
      period: 'на місяць',
      badge: 'Найпопулярніший',
      description: 'Для діючих глемпінгів з кількома будиночками, чанами та сезонними цінами.',
      features: [
        'До 10 об’єктів (котеджі, куполи, сауни, чани)',
        'Спільні чаші (Shared Assets) без накладок',
        'Гнучкі тарифи вихідного дня та святкові сезони',
        'Знижки на проживання від 3+ діб',
        'Сповіщення про нові замовлення в Telegram',
        'Конструктор трав’яних заварок та доп-послуг',
        'Пріоритетна підтримка у чаті',
      ],
      ctaText: 'Підключити тариф PRO',
      ctaHref: '/register',
      isPopular: true,
    },
    {
      name: 'BUSINESS',
      price: '1 490 ₴',
      period: 'на місяць',
      badge: 'Курортний максимум',
      description: 'Для великих відпочинкових зон, мереж глемпінгів та спа-готелів.',
      features: [
        'Безлімітна кількість будиночків та СПА-зон',
        'Підключення власного домену (booking.yourdomain.ua)',
        'Багатокористувацький доступ (адміністратори, покоївки)',
        'Розширена фінансова аналітика та звіти',
        'Персональний менеджер та налаштування «під ключ»',
        'API інтеграція з замками та касами',
      ],
      ctaText: 'Обрати Business',
      ctaHref: '/register',
      isPopular: false,
    },
  ];

  return (
    <section id="pricing" className="py-20 border-b border-[#1A1A1E]/10 bg-[#ECECEE]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
          <div className="text-xs font-bold uppercase tracking-wider text-[#C09A18]">
            Прозорі тарифи
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1E] tracking-tight">
            Фіксована підписка без відсотків з ваших продажів
          </h2>
          <p className="text-sm sm:text-base text-[#1A1A1E]/70 leading-relaxed">
            На відміну від агрегаторів, ми не забираємо 15-20% з кожного бронювання. Ви платите фіксовану вартість інструменту, а весь прибуток залишається у вас.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {plans.map((plan, idx) => (
            <div
              key={idx}
              className={`rounded-3xl border p-8 flex flex-col justify-between transition-all duration-300 relative ${
                plan.isPopular
                  ? 'border-[#C09A18] bg-[#1A1A1E] text-white shadow-2xl scale-[1.02]'
                  : 'border-[#1A1A1E]/10 bg-white text-[#1A1A1E] shadow-xs hover:border-[#C09A18]'
              }`}
            >
              {plan.isPopular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#C09A18] text-[#1A1A1E] shadow-sm flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>{plan.badge}</span>
                </div>
              )}

              <div className="space-y-6">
                <div>
                  {!plan.isPopular && (
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#C09A18] block mb-1">
                      {plan.badge}
                    </span>
                  )}
                  <h3 className="text-2xl font-black">{plan.name}</h3>
                  <p
                    className={`text-xs mt-2 leading-relaxed ${
                      plan.isPopular ? 'text-stone-300' : 'text-[#1A1A1E]/60'
                    }`}
                  >
                    {plan.description}
                  </p>
                </div>

                <div className="border-y border-current/10 py-4 tabular-nums">
                  <span className="text-4xl font-black font-mono tracking-tight">{plan.price}</span>
                  <span
                    className={`text-xs ml-2 ${
                      plan.isPopular ? 'text-stone-400' : 'text-stone-500'
                    }`}
                  >
                    / {plan.period}
                  </span>
                </div>

                {/* Features */}
                <ul className="space-y-3 text-xs">
                  {plan.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-start gap-2.5">
                      <div
                        className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          plan.isPopular
                            ? 'bg-[#C09A18] text-[#1A1A1E]'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </div>
                      <span className={plan.isPopular ? 'text-stone-200' : 'text-[#1A1A1E]/80'}>
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8">
                <Button
                  asChild
                  className={`w-full h-12 rounded-xl text-xs font-bold uppercase tracking-wider gap-2 shadow-xs cursor-pointer ${
                    plan.isPopular
                      ? 'bg-[#C09A18] hover:bg-[#A88410] text-[#1A1A1E]'
                      : 'bg-[#1A1A1E] hover:bg-[#2D2A26] text-white'
                  }`}
                >
                  <Link href={plan.ctaHref}>
                    <span>{plan.ctaText}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default LandingPricing;
