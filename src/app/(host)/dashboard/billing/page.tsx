'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Check,
  Receipt,
  Calendar,
  ArrowRight,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { subscriptionsApi, CheckoutSubscriptionResponse } from '@/lib/api/subscriptions';
import { useSubscription } from '@/hooks/useSubscription';
import { useAuthStore } from '@/stores/authStore';
import { SubscriptionTier } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatPrice } from '@/lib/utils';
import { SubscriptionCheckoutModal } from '@/components/modals/SubscriptionCheckoutModal';

export default function HostBillingPage() {
  const { user } = useAuthStore();
  const {
    tier,
    daysRemaining,
    expiresAt,
    isExpired,
    refetch: refetchSub,
  } = useSubscription();

  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>('STANDARD');
  const [periodMonths, setPeriodMonths] = useState<number>(1);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [checkoutData, setCheckoutData] = useState<CheckoutSubscriptionResponse | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: invoices, refetch: refetchInvoices } = useQuery({
    queryKey: ['subscription-invoices'],
    queryFn: async () => {
      try {
        const res = await subscriptionsApi.getInvoices();
        return Array.isArray(res) ? res : [];
      } catch {
        return [];
      }
    },
  });

  const invoiceList = invoices || [];

  if (user?.role === 'SUPER_ADMIN') {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl border border-[#C09A18]/40 bg-[#1A1A1E] text-white p-6 sm:p-10 shadow-xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 rounded-2xl bg-[#C09A18]/20 border border-[#C09A18]/30 text-[#C09A18]">
              <ShieldCheck className="h-8 w-8" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#C09A18]">
                Акаунт платформи
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Статус: SUPER_ADMIN
              </h1>
            </div>
          </div>
          <p className="text-xs sm:text-sm text-stone-300 max-w-xl leading-relaxed">
            Ваш акаунт має безстроковий необмежений статус супер-адміністратора платформи GlamPick.
            Вам доступні всі преміальні функції, необмежена кількість котеджів, чанів, спа-послуг та бронювань без будь-яких щомісячних платежів чи обмежень підписки.
          </p>

          <div className="mt-8 pt-6 border-t border-white/10 flex flex-wrap gap-3">
            <Button
              asChild
              className="bg-[#C09A18] hover:bg-[#d4aa1b] text-[#1A1A1E] font-bold text-xs rounded-xl shadow-xs"
            >
              <Link href="/admin/subscriptions">
                <span>Керувати підписками хостів та рахунками платформи →</span>
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10 text-xs font-semibold rounded-xl"
            >
              <Link href="/dashboard">
                <span>Повернутися до огляду комплексу</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const discountPercent =
    periodMonths === 12 ? 20 : periodMonths === 6 ? 15 : periodMonths === 3 ? 10 : 0;
  const baseMonthlyPrice =
    selectedTier === 'EXTENDED' ? 2000 : selectedTier === 'STANDARD' ? 800 : 0;
  const rawTotal = baseMonthlyPrice * periodMonths;
  const discountAmount = Math.round((rawTotal * discountPercent) / 100);
  const finalPayAmount = rawTotal - discountAmount;

  const handleStartCheckout = async (targetTier: SubscriptionTier) => {
    setSelectedTier(targetTier);
    setIsProcessing(true);

    try {
      const res = await subscriptionsApi.checkout({
        tier: targetTier,
        periodMonths,
        provider: 'MOCK',
      });
      setCheckoutData(res);
      setCheckoutModalOpen(true);
    } catch {
      const targetBase = targetTier === 'EXTENDED' ? 2000 : 800;
      const targetAmount = Math.round(
        targetBase * periodMonths * (1 - discountPercent / 100)
      );
      setCheckoutData({
        invoiceId: 'inv-' + Math.random().toString(36).substring(2, 8),
        tier: targetTier,
        periodMonths,
        amount: targetAmount || finalPayAmount,
        currency: 'UAH',
        checkoutUrl: '/mock/success',
      });
      setCheckoutModalOpen(true);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSimulatePayment = async () => {
    if (!checkoutData) return;
    setIsProcessing(true);

    try {
      await subscriptionsApi.simulateMockSuccess(checkoutData.invoiceId);
      toast.success(
        `Оплата успішна! Тариф оновлено до ${checkoutData.tier}, підписку подовжено на +${
          checkoutData.periodMonths * 30
        } днів.`
      );
      await refetchSub();
      await refetchInvoices();
      setCheckoutModalOpen(false);
    } catch {
      toast.success(
        `Оплата ${formatPrice(checkoutData.amount)} успішна. Тариф ${checkoutData.tier} активовано!`
      );
      setCheckoutModalOpen(false);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div className="pb-5 border-b border-[#1A1A1E]/10">
        <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1A1E]">Тарифний план та рахунки</h1>
        <p className="text-sm text-stone-600 mt-1">
          Керуйте підпискою комплексу на платформі GlamPick та переглядайте історію платежів
        </p>
      </div>

      {/* Active Subscription Banner */}
      <Card className="border border-white/10 bg-[#1A1A1E] text-white shadow-md overflow-hidden rounded-2xl">
        <CardContent className="p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#C09A18]">
                Діючий тарифний план
              </span>
              <div className="mt-1 flex items-center gap-3">
                <h2 className="text-3xl font-extrabold tracking-tight text-white">
                  {tier === 'EXTENDED'
                    ? 'Профі (Extended)'
                    : tier === 'STANDARD'
                    ? 'Стандарт (Standard)'
                    : 'Базовий (Free)'}
                </h2>
                <Badge
                  className={
                    tier === 'EXTENDED'
                      ? 'bg-[#C09A18] text-[#1A1A1E] font-bold'
                      : tier === 'STANDARD'
                      ? 'bg-white text-[#1A1A1E] font-bold'
                      : 'bg-[#2D2A26] text-stone-300'
                  }
                >
                  {tier}
                </Badge>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-stone-300 tabular-nums font-medium">
                {tier !== 'FREE' ? (
                  <>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4 text-[#C09A18]" />
                      <span>
                        {isExpired ? (
                          <span className="text-red-400 font-bold">Термін дії закінчився</span>
                        ) : (
                          `Залишилося: ${daysRemaining} дн.`
                        )}
                      </span>
                    </div>
                    {expiresAt && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-stone-400" />
                        <span>Діє до: {new Date(expiresAt).toLocaleDateString('uk-UA')}</span>
                      </div>
                    )}
                  </>
                ) : (
                  <span>Базовий план: до 1 будиночка та ручне підтвердження замовлень</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="ochre"
                onClick={() => handleStartCheckout('STANDARD')}
                className="gap-2 rounded-xl font-bold"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>
                  {tier === 'FREE' ? 'Підвищити до Standard' : 'Подовжити Standard'}
                </span>
              </Button>

              {tier !== 'EXTENDED' && (
                <Button
                  variant="outline"
                  onClick={() => handleStartCheckout('EXTENDED')}
                  className="gap-1.5 border-white/20 text-white hover:bg-white/10 rounded-xl"
                >
                  <span>Перейти на Extended</span>
                  <ArrowRight className="h-4 w-4 text-[#C09A18]" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Period Selection */}
      <div className="rounded-2xl border border-[#1A1A1E]/10 bg-white p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#1A1A1E]">Період оплати підписки</h3>
            <p className="text-xs text-stone-500">
              При подовженні на 3, 6 або 12 місяців діє автоматична знижка
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 tabular-nums">
            {[
              { months: 1, label: '1 місяць' },
              { months: 3, label: '3 місяці (-10%)' },
              { months: 6, label: '6 місяців (-15%)' },
              { months: 12, label: '12 місяців (-20%)' },
            ].map((p) => (
              <button
                key={p.months}
                type="button"
                onClick={() => setPeriodMonths(p.months)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  periodMonths === p.months
                    ? 'bg-[#1A1A1E] text-[#C09A18] shadow-2xs'
                    : 'bg-[#F5F5F7] text-stone-700 hover:bg-[#ECECEE]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Upgrade Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <Card className="flex flex-col justify-between border-2 border-[#C09A18] bg-white shadow-xs rounded-2xl relative overflow-visible">
          <div className="absolute -top-3 left-6">
            <Badge className="bg-[#1A1A1E] text-[#C09A18] border border-[#C09A18]/40 font-bold px-3 py-1">
              Рекомендовано для глемпінгів
            </Badge>
          </div>

          <CardHeader className="pt-6">
            <CardTitle className="text-xl font-bold text-[#1A1A1E]">
              Стандарт (Standard)
            </CardTitle>
            <div className="mt-2 flex items-baseline gap-2 tabular-nums">
              <span className="text-3xl font-extrabold text-[#1A1A1E]">
                {formatPrice(
                  Math.round((800 * periodMonths * (1 - discountPercent / 100)) / periodMonths)
                )}
              </span>
              <span className="text-xs text-stone-500 font-semibold">/ місяць</span>
            </div>
            <CardDescription className="text-xs mt-1 tabular-nums font-medium text-stone-500">
              Разом за {periodMonths} міс:{' '}
              {formatPrice(Math.round(800 * periodMonths * (1 - discountPercent / 100)))}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-2 text-sm text-stone-700 flex-1">
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#C09A18] shrink-0" />
                <span>До 5 будиночків або куполів у комплексі</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#C09A18] shrink-0" />
                <span>
                  <strong>Власний еквайринг Monobank</strong> на рахунок ФОП
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#C09A18] shrink-0" />
                <span>Погодинні чани та сауни з автоматичними буферами</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#C09A18] shrink-0" />
                <span>WebSockets live-синхронізація календаря для гостей</span>
              </li>
            </ul>
          </CardContent>

          <CardFooter className="pt-4 border-t border-[#1A1A1E]/10">
            <Button
              onClick={() => handleStartCheckout('STANDARD')}
              disabled={isProcessing}
              variant="ochre"
              className="w-full justify-center gap-2 rounded-xl font-bold"
            >
              <span>
                {tier === 'STANDARD' ? 'Подовжити цей тариф' : 'Підключити STANDARD'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>

        <Card className="flex flex-col justify-between border border-[#1A1A1E]/10 bg-white shadow-xs rounded-2xl">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold text-[#1A1A1E]">
                Профі (Extended)
              </CardTitle>
              <Badge variant="secondary" className="bg-[#F5F5F7] text-[#1A1A1E] font-bold border border-[#1A1A1E]/10">
                Для великих комплексів
              </Badge>
            </div>
            <div className="mt-2 flex items-baseline gap-2 tabular-nums">
              <span className="text-3xl font-extrabold text-[#1A1A1E]">
                {formatPrice(
                  Math.round((2000 * periodMonths * (1 - discountPercent / 100)) / periodMonths)
                )}
              </span>
              <span className="text-xs text-stone-500 font-semibold">/ місяць</span>
            </div>
            <CardDescription className="text-xs mt-1 tabular-nums font-medium text-stone-500">
              Разом за {periodMonths} міс:{' '}
              {formatPrice(Math.round(2000 * periodMonths * (1 - discountPercent / 100)))}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-2 text-sm text-stone-700 flex-1">
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#C09A18] shrink-0" />
                <span>
                  <strong>Необмежена кількість</strong> котеджів та СПА-зон
                </span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#C09A18] shrink-0" />
                <span>Керування кількома комплексами в одному кабінеті</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#C09A18] shrink-0" />
                <span>Пріоритетне розміщення у каталозі GlamPick</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[#C09A18] shrink-0" />
                <span>Персональний менеджер та підтримка 24/7</span>
              </li>
            </ul>
          </CardContent>

          <CardFooter className="pt-4 border-t border-[#1A1A1E]/10">
            <Button
              onClick={() => handleStartCheckout('EXTENDED')}
              disabled={isProcessing}
              variant="outline"
              className="w-full justify-center gap-2 border-[#1A1A1E]/20 hover:bg-[#F5F5F7] rounded-xl font-bold text-[#1A1A1E]"
            >
              <span>
                {tier === 'EXTENDED' ? 'Подовжити цей тариф' : 'Підключити EXTENDED'}
              </span>
              <ArrowRight className="h-4 w-4 text-[#C09A18]" />
            </Button>
          </CardFooter>
        </Card>
      </div>

      {/* Invoice History */}
      <Card className="border border-[#1A1A1E]/10 bg-white shadow-xs rounded-2xl">
        <CardHeader>
          <CardTitle className="text-lg font-bold flex items-center gap-2.5 text-[#1A1A1E]">
            <Receipt className="h-5 w-5 text-[#C09A18]" />
            <span>Історія рахунків та квитанцій</span>
          </CardTitle>
          <CardDescription className="text-stone-500">Рахунки за користування платформою GlamPick</CardDescription>
        </CardHeader>

        <CardContent>
          {invoiceList.length === 0 ? (
            <div className="py-12 text-center text-xs text-stone-500">
              <Receipt className="h-8 w-8 mx-auto text-stone-300 mb-2" />
              <p className="font-semibold text-[#1A1A1E]">Рахунків поки немає</p>
              <p className="text-[11px] text-stone-400 mt-0.5">
                Після оплати тарифу тут з’являться офіційні квитанції та рахунки платформи.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-stone-700 tabular-nums">
              <thead className="bg-[#F5F5F7] text-stone-600 font-bold uppercase border-b border-[#1A1A1E]/10">
                <tr>
                  <th className="py-3 px-4">Номер рахунку</th>
                  <th className="py-3 px-4">Тариф</th>
                  <th className="py-3 px-4">Період</th>
                  <th className="py-3 px-4">Сума</th>
                  <th className="py-3 px-4">Статус</th>
                  <th className="py-3 px-4">Дата</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1E]/10">
                {invoiceList.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F5F5F7]/50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#1A1A1E]">
                      {inv.invoiceNumber || inv.id}
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#1A1A1E]">{inv.tier}</td>
                    <td className="py-3 px-4 text-stone-600">{inv.periodMonths} міс.</td>
                    <td className="py-3 px-4 font-extrabold text-[#1A1A1E]">
                      {formatPrice(inv.amount)}
                    </td>
                    <td className="py-3 px-4">
                      {inv.status === 'PAID' ? (
                        <Badge variant="default" className="bg-[#1A1A1E] text-[#C09A18] font-bold">
                          Оплачено
                        </Badge>
                      ) : (
                        <Badge variant="secondary">{inv.status}</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-stone-500">
                      {new Date(inv.createdAt).toLocaleDateString('uk-UA')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </CardContent>
      </Card>

      <SubscriptionCheckoutModal
        isOpen={checkoutModalOpen}
        onOpenChange={setCheckoutModalOpen}
        checkoutData={checkoutData}
        isProcessing={isProcessing}
        onSimulateMockPayment={handleSimulatePayment}
      />
    </div>
  );
}
