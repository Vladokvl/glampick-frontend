'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Check, ShieldCheck, ArrowRight, HelpCircle } from 'lucide-react';
import { subscriptionsApi } from '@/lib/api/subscriptions';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatPrice } from '@/lib/utils';
import { DEMO_PLANS } from '@/lib/mocks/demoData';

export default function PricingPage() {
  const { data: plans } = useQuery({
    queryKey: ['subscription-plans'],
    queryFn: async () => {
      try {
        const res = await subscriptionsApi.getPlans();
        return res?.length ? res : DEMO_PLANS;
      } catch {
        return DEMO_PLANS;
      }
    },
  });

  const displayPlans = plans || DEMO_PLANS;

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <Badge variant="secondary" className="mb-4 bg-emerald-100 text-emerald-900 border border-emerald-200">
          <ShieldCheck className="mr-1.5 h-3.5 w-3.5 text-emerald-800" />
          Платформа прямих бронювань для власників глемпінгів
        </Badge>
        <h1 className="font-display text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
          Прозорі тарифи для вашого комплексу
        </h1>
        <p className="mt-4 text-lg text-stone-600 leading-relaxed">
          Отримуйте прямі оплати від гостей на свій ФОП через Monobank, керуйте чанами та котеджами без складних таблиць.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3 items-stretch">
        {displayPlans.map((plan) => {
          const isStandard = plan.tier === 'STANDARD';
          const isExtended = plan.tier === 'EXTENDED';

          return (
            <Card
              key={plan.tier}
              className={`relative flex flex-col justify-between transition-all duration-300 ${
                isStandard
                  ? 'border-2 border-emerald-700 shadow-xl lg:-translate-y-2 bg-gradient-to-b from-emerald-50/40 via-white to-white'
                  : 'hover:border-stone-400'
              }`}
            >
              {isStandard && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                  <Badge className="bg-emerald-800 text-white shadow-md font-semibold px-3 py-1">
                    Найпопулярніший для глемпінгів
                  </Badge>
                </div>
              )}

              <CardHeader className="pt-8">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl font-bold text-stone-900">{plan.name}</CardTitle>
                  {isExtended && (
                    <Badge variant="secondary" className="bg-amber-100 text-amber-900">
                      VIP
                    </Badge>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-stone-900">
                    {plan.priceMonthly === 0 ? 'Безкоштовно' : formatPrice(plan.priceMonthly)}
                  </span>
                  {plan.priceMonthly > 0 && <span className="text-sm font-medium text-stone-500">/ місяць</span>}
                </div>

                <CardDescription className="mt-2 text-stone-600">
                  {plan.tier === 'FREE' && 'Ідеально для старту з одним котеджем'}
                  {plan.tier === 'STANDARD' && 'Повноцінний комплект з еквайрингом на ФОП та чанами'}
                  {plan.tier === 'EXTENDED' && 'Для великих курортів та мереж відпочинку'}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-1">
                <div className="border-t border-stone-200/80 pt-6">
                  <p className="text-xs font-semibold uppercase tracking-wider text-stone-500 mb-4">
                    Що входить у тариф:
                  </p>
                  <ul className="space-y-3 text-sm text-stone-700">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <div
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                            isStandard ? 'bg-emerald-800 text-white' : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          <Check className="h-3 w-3" />
                        </div>
                        <span className="leading-snug">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>

              <CardFooter className="pt-6 border-t border-stone-100">
                <Button
                  asChild
                  variant={isStandard ? 'default' : 'outline'}
                  size="lg"
                  className="w-full justify-center gap-2"
                >
                  <Link href={`/register?tier=${plan.tier}`}>
                    <span>{plan.priceMonthly === 0 ? 'Спробувати безкоштовно' : 'Підключити тариф'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          );
        })}
      </div>

      <div className="mt-16 rounded-2xl border border-stone-200 bg-stone-100/70 p-8">
        <h3 className="text-lg font-bold text-stone-900 flex items-center gap-2 mb-4">
          <HelpCircle className="h-5 w-5 text-emerald-800" />
          Як працюють розрахунки та Monobank еквайринг?
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-stone-600 leading-relaxed">
          <div>
            <h4 className="font-semibold text-stone-800 mb-1">Гроші гостей — одразу на ваш рахунок</h4>
            <p>
              GlamPick не утримує кошти гостей у себе. Ви підключаєте власний токен еквайрингу Monobank у кабінеті хоста, і 100% суми або 30% завдатку надходять напряму на ваш розрахунковий рахунок ФОП.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-stone-800 mb-1">Оплата SaaS-підписки</h4>
            <p>
              Підписка на платформу оплачується щомісяця або на 3/6/12 місяців на розрахунковий рахунок платформи GlamPick через Monobank або банківський переказ.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
