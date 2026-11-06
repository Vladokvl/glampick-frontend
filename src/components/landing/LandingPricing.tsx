'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface PricingPlan {
  name: string;
  price: string;
  period: string;
  subtitle: string;
  description: string;
  features: string[];
  ctaText: string;
  ctaHref: string;
  highlighted: boolean;
}

const PLANS: PricingPlan[] = [
  {
    name: 'СТАРТ (FREE)',
    price: '0 ₴',
    period: 'назавжди',
    subtitle: 'До 3 об’єктів на локації',
    description:
      'Для власників невеликої садиби, одного-двох гостьових будиночків або камерної зони відпочинку.',
    features: [
      'До 3 об’єктів (наприклад: 2 будиночки + лазня або купіль)',
      '0% комісії з кожного вашого бронювання',
      'Персональна мобільна сторінка для соцмереж і карт',
      'Автоматичні технічні перерви на прибирання та підготовку',
      'Календар зайнятості та швидке внесення телефонних броней',
      'Прямий прийом завдатків на ваш рахунок ФОП',
    ],
    ctaText: 'Спробувати безкоштовно',
    ctaHref: '/register',
    highlighted: false,
  },
  {
    name: 'КОМПЛЕКС (PRO)',
    price: '790 ₴',
    period: 'на місяць',
    subtitle: 'До 10 об’єктів • Вибір більшості баз',
    description:
      'Для діючих баз відпочинку, котеджних містечок і глемпінгів із кількома будиночками та спільними локаціями.',
    features: [
      'До 10 об’єктів (котеджі, будиночки, СПА-зона, альтанки, прокат)',
      'Спільні локації з автоматичним захистом від подвійного запису',
      'Тарифи буднів і вихідних, святкові ціни та знижки від 3+ діб',
      'Каталог додаткових послуг: сніданки, дрова, прокат у чеку гостя',
      'Миттєві сповіщення про нові оплати в Telegram адміністратора',
      'Звіти по завантаженості та виручці всієї бази відпочинку',
    ],
    ctaText: 'Підключити тариф PRO',
    ctaHref: '/register',
    highlighted: true,
  },
  {
    name: 'КУРОРТ (BUSINESS)',
    price: '1 490 ₴',
    period: 'на місяць',
    subtitle: 'Безліміт об’єктів та супровід',
    description:
      'Для великих заміських комплексів, парк-готелів та мережевих баз відпочинку з командою персоналу.',
    features: [
      'Необмежена кількість котеджів, номерів та погодинних локацій',
      'Підключення власного домену (booking.vasha-baza.ua)',
      'Окремі ролі доступу для власника, адміністраторів і персоналу',
      'Повне налаштування вашої бази нашими спеціалістами під ключ',
      'Інтеграція з програмними РРО та зовнішніми календарями',
      'Пріоритетна пряма лінія підтримки 7 днів на тиждень',
    ],
    ctaText: 'Підключити тариф Business',
    ctaHref: '/register',
    highlighted: false,
  },
];

export function LandingPricing() {
  return (
    <section
      id="pricing"
      className="py-24 sm:py-32 bg-[#EFECE4] text-[#161618] border-b border-[#161618]/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Шапка секції */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-14 border-b border-[#161618]/12">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-mono uppercase tracking-widest text-[#8C6D0F]">
              04 / Чесні умови без відсотків із вашого обороту
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#161618] leading-[1.08]">
              Фіксована ціна на місяць —{' '}
              <span className="font-serif italic font-semibold text-[#8C6D0F]">
                замість 15% комісії з кожного гостя
              </span>
            </h2>
          </div>

          {/* Наочне порівняння з комісією агрегатора */}
          <div className="lg:col-span-5">
            <div className="p-5 rounded-2xl bg-[#FDFCFA] border border-[#161618]/12 space-y-2">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#8C6D0F] font-bold">
                Проста математика для власника бази:
              </div>
              <p className="text-xs text-[#161618]/80 leading-relaxed">
                При обороті бази <strong>120 000 ₴/міс</strong> сайти-посередники з комісією 15% забирають у вас <strong>18 000 ₴ щомісяця</strong>. У GlamPick ви платите фіксовані <strong>790 ₴/міс</strong>, а всі 100% оплат гостей ідуть прямо на ваш ФОП.
              </p>
            </div>
          </div>
        </div>

        {/* Картки тарифів */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`rounded-2xl p-7 sm:p-9 flex flex-col justify-between transition-all ${
                plan.highlighted
                  ? 'bg-[#161618] text-white border-2 border-[#C09A18] shadow-2xl'
                  : 'bg-[#FDFCFA] text-[#161618] border border-[#161618]/12'
              }`}
            >
              <div className="space-y-6">
                <div className="space-y-2">
                  <div
                    className={`text-[11px] font-mono uppercase tracking-widest font-bold ${
                      plan.highlighted ? 'text-[#F2D17B]' : 'text-[#8C6D0F]'
                    }`}
                  >
                    {plan.subtitle}
                  </div>
                  <h3 className="text-2xl font-extrabold tracking-tight">{plan.name}</h3>
                  <p
                    className={`text-xs leading-relaxed ${
                      plan.highlighted ? 'text-stone-300' : 'text-[#161618]/70'
                    }`}
                  >
                    {plan.description}
                  </p>
                </div>

                <div
                  className={`py-5 border-y flex items-baseline gap-2 ${
                    plan.highlighted ? 'border-white/12' : 'border-[#161618]/10'
                  }`}
                >
                  <span className="text-4xl sm:text-5xl font-extrabold font-mono tracking-tight">
                    {plan.price}
                  </span>
                  <span
                    className={`text-xs font-mono ${
                      plan.highlighted ? 'text-stone-400' : 'text-[#161618]/60'
                    }`}
                  >
                    / {plan.period}
                  </span>
                </div>

                <ul className="space-y-3 text-xs sm:text-sm">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5">
                      <span
                        className={`font-mono font-bold shrink-0 ${
                          plan.highlighted ? 'text-[#F2D17B]' : 'text-[#8C6D0F]'
                        }`}
                      >
                        —
                      </span>
                      <span
                        className={
                          plan.highlighted ? 'text-stone-200' : 'text-[#161618]/85'
                        }
                      >
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-8">
                <Button
                  asChild
                  className={`w-full h-12 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer ${
                    plan.highlighted
                      ? 'bg-[#C09A18] hover:bg-[#D4AD24] text-[#161618]'
                      : 'bg-[#161618] hover:bg-[#2A2A2E] text-white'
                  }`}
                >
                  <Link href={plan.ctaHref}>{plan.ctaText}</Link>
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
