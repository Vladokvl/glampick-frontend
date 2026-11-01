'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, CheckCircle2, Plus, Building2, Home, Flame, CalendarRange, Tags } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/stores/authStore';
import { useSubscription } from '@/hooks/useSubscription';
import { useHostLocation } from '@/hooks/useHostLocation';
import { adminApi } from '@/lib/api/admin';
import { formatPrice } from '@/lib/utils';
import { CreateLocationModal } from '@/components/modals/CreateLocationModal';

export default function HostDashboardPage() {
  const { user } = useAuthStore();
  const { tier, daysRemaining } = useSubscription();
  const { location, locationId, hasLocations, refetchLocations, setActiveLocationId } = useHostLocation();
  const [isCreateLocationOpen, setIsCreateLocationOpen] = useState(false);

  const { data: orders, refetch: refetchOrders } = useQuery({
    queryKey: ['host-overview-orders', locationId],
    queryFn: async () => {
      if (!locationId) return [];
      try {
        const res = await adminApi.getOrdersByLocation(locationId);
        return Array.isArray(res) ? res : [];
      } catch {
        return [];
      }
    },
  });

  const orderList = orders || [];

  const pendingOrders = orderList.filter(
    (o) =>
      o.status === 'PENDING_CONFIRMATION' ||
      o.status === 'PENDING_PAYMENT'
  );
  const confirmedOrders = orderList.filter(
    (o) => o.status === 'CONFIRMED' || o.status === 'COMPLETED'
  );
  const totalRevenue = orderList
    .filter((o) => o.status === 'CONFIRMED' || o.status === 'COMPLETED')
    .reduce((acc, o) => acc + (Number(o.totalPrice) || 0), 0);

  const recentOrders = orderList.slice(0, 8);
  const accommodationsCount =
    location?._count?.accommodations ?? location?.accommodations?.length ?? 0;
  const servicesCount =
    location?._count?.services ?? location?.services?.length ?? 0;

  const handleQuickConfirm = async (orderId: string) => {
    try {
      await adminApi.confirmOrder(orderId);
      toast.success(`Замовлення #${orderId.slice(0, 8)} підтверджено`);
      refetchOrders();
    } catch {
      toast.error('Не вдалося підтвердити замовлення');
    }
  };

  return (
    <div className="space-y-8">
      {!hasLocations && (
        <div className="rounded-2xl border-2 border-dashed border-[#1A1A1E]/20 bg-white p-8 text-center sm:p-12 shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1A1A1E] text-[#C09A18] mb-4">
            <Building2 className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#1A1A1E] mb-2">
            Вітаємо у GlamPick Host!
          </h2>
          <p className="max-w-md mx-auto text-sm text-stone-600 mb-6 leading-relaxed">
            Створіть свій перший відпочинковий комплекс, щоб додавати будиночки, налаштувати чани та почати приймати бронювання.
          </p>
          <Button
            type="button"
            onClick={() => setIsCreateLocationOpen(true)}
            variant="ochre"
            className="rounded-xl px-6 py-2.5 font-semibold gap-2"
          >
            <Plus className="h-4 w-4" />
            <span>Створити перший комплекс</span>
          </Button>
        </div>
      )}

      {/* Top Operational Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#1A1A1E]/10">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-stone-500 font-semibold">
            <span>Кабінет власника</span>
            <span className="text-stone-300">/</span>
            <span className="text-[#1A1A1E]">
              {location?.name || 'Оберіть комплекс'}
            </span>
            {location?.city && (
              <>
                <span className="text-stone-300">·</span>
                <span className="text-stone-500">{location.city}</span>
              </>
            )}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1A1E] mt-1">
            Операційний огляд комплексу
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Button asChild variant="default" className="rounded-xl">
            <Link href="/dashboard/orders">
              <span>Усі замовлення ({orderList.length})</span>
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsCreateLocationOpen(true)}
            className="gap-1.5 rounded-xl border-[#1A1A1E]/15"
          >
            <Plus className="h-4 w-4 text-[#C09A18]" />
            <span>Додати комплекс</span>
          </Button>
        </div>
      </div>

      {/* Metric Ledger */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 rounded-2xl border border-[#1A1A1E]/10 bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#1A1A1E]/10 shadow-xs tabular-nums overflow-hidden">
        <div className="p-6">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Активні та очікувані заявки
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1A1A1E]">
              {pendingOrders.length}
            </span>
            <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200">
              в обробці
            </span>
          </div>
        </div>

        <div className="p-6">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Підтверджені бронювання
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1A1A1E]">
              {confirmedOrders.length}
            </span>
            <span className="text-xs text-stone-500 font-medium">
              з {orderList.length} загалом
            </span>
          </div>
        </div>

        <div className="p-6">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            Сума активних бронювань
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-[#1A1A1E]">
              {formatPrice(totalRevenue)}
            </span>
            <span className="text-xs font-semibold text-stone-400">UAH</span>
          </div>
        </div>

        <div className="p-6 bg-[#2D2A26] text-white">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#C09A18]">
              Тариф: {tier}
            </span>
            <Link
              href="/dashboard/billing"
              className="text-xs font-semibold text-stone-300 hover:text-white transition-colors underline-offset-4 hover:underline"
            >
              Керувати
            </Link>
          </div>
          <div className="mt-2">
            <span className="text-xl font-bold text-white">
              {tier === 'FREE' ? 'Базовий доступ' : `${daysRemaining} дн. активності`}
            </span>
            <p className="text-xs text-stone-400 mt-1 truncate">
              {user?.email || 'host@glampick.ua'}
            </p>
          </div>
        </div>
      </div>

      {/* Resource Directory Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/dashboard/accommodations"
          className="group flex flex-col justify-between rounded-2xl border border-[#1A1A1E]/10 bg-white p-5 hover:border-[#C09A18] hover:shadow-sm transition-all"
        >
          <div className="flex items-center justify-between text-xs text-stone-500 tabular-nums">
            <span className="font-semibold text-stone-600 flex items-center gap-1.5">
              <Home className="h-3.5 w-3.5 text-[#C09A18]" />
              <span>Житловий фонд</span>
            </span>
            <span className="font-bold text-[#1A1A1E] bg-[#ECECEE] px-2 py-0.5 rounded-md">
              {accommodationsCount} об’єктів
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-bold text-[#1A1A1E] flex items-center justify-between">
              <span>Будиночки</span>
              <ArrowUpRight className="h-4 w-4 text-stone-400 group-hover:text-[#C09A18] transition-colors" />
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Ціни за добу, місткість гостей та прив’язка чанів
            </p>
          </div>
        </Link>

        <Link
          href="/dashboard/services"
          className="group flex flex-col justify-between rounded-2xl border border-[#1A1A1E]/10 bg-white p-5 hover:border-[#C09A18] hover:shadow-sm transition-all"
        >
          <div className="flex items-center justify-between text-xs text-stone-500 tabular-nums">
            <span className="font-semibold text-stone-600 flex items-center gap-1.5">
              <Flame className="h-3.5 w-3.5 text-[#C09A18]" />
              <span>СПА та послуги</span>
            </span>
            <span className="font-bold text-[#1A1A1E] bg-[#ECECEE] px-2 py-0.5 rounded-md">
              {servicesCount} послуг
            </span>
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-bold text-[#1A1A1E] flex items-center justify-between">
              <span>Чани та джакузі</span>
              <ArrowUpRight className="h-4 w-4 text-stone-400 group-hover:text-[#C09A18] transition-colors" />
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              2-годинні сеанси, буфери підготовки та заварки трав
            </p>
          </div>
        </Link>

        <Link
          href="/dashboard/calendar"
          className="group flex flex-col justify-between rounded-2xl border border-[#1A1A1E]/10 bg-white p-5 hover:border-[#C09A18] hover:shadow-sm transition-all"
        >
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span className="font-semibold text-stone-600 flex items-center gap-1.5">
              <CalendarRange className="h-3.5 w-3.5 text-[#C09A18]" />
              <span>Зайнятість</span>
            </span>
            <span className="font-bold text-[#1A1A1E] bg-[#ECECEE] px-2 py-0.5 rounded-md">Live-сітка</span>
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-bold text-[#1A1A1E] flex items-center justify-between">
              <span>Календар та блекаути</span>
              <ArrowUpRight className="h-4 w-4 text-stone-400 group-hover:text-[#C09A18] transition-colors" />
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Шахматка заїздів і закриття дат на техобслуговування
            </p>
          </div>
        </Link>

        <Link
          href="/dashboard/pricing"
          className="group flex flex-col justify-between rounded-2xl border border-[#1A1A1E]/10 bg-white p-5 hover:border-[#C09A18] hover:shadow-sm transition-all"
        >
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span className="font-semibold text-stone-600 flex items-center gap-1.5">
              <Tags className="h-3.5 w-3.5 text-[#C09A18]" />
              <span>Тарифи</span>
            </span>
            <span className="font-bold text-[#1A1A1E] bg-[#ECECEE] px-2 py-0.5 rounded-md">Сезони</span>
          </div>
          <div className="mt-4">
            <h3 className="text-lg font-bold text-[#1A1A1E] flex items-center justify-between">
              <span>Ціни та знижки</span>
              <ArrowUpRight className="h-4 w-4 text-stone-400 group-hover:text-[#C09A18] transition-colors" />
            </h3>
            <p className="text-xs text-stone-500 mt-1">
              Індивідуальні сезонні ставки для будинків та чанів
            </p>
          </div>
        </Link>
      </div>

      {/* Recent Bookings Ledger */}
      <div className="rounded-2xl border border-[#1A1A1E]/10 bg-white overflow-hidden shadow-xs">
        <div className="px-6 py-5 border-b border-[#1A1A1E]/10 flex items-center justify-between bg-white">
          <div>
            <h2 className="text-base font-bold text-[#1A1A1E]">
              Журнал бронювань ({location?.name || 'Локація'})
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Реальні замовлення будиночків та погодинних сеансів чану / джакузі
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="border-[#1A1A1E]/15 rounded-xl">
            <Link href="/dashboard/orders">Переглянути всі</Link>
          </Button>
        </div>

        {recentOrders.length === 0 ? (
          <div className="p-10 text-center text-sm text-stone-500">
            Поки що немає створених бронювань. Створіть тестове бронювання на сторінці локації, і воно з’явиться тут.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-[#F5F5F7] text-stone-600 font-semibold uppercase tracking-wider border-b border-[#1A1A1E]/10">
                <tr>
                  <th className="py-3.5 px-6 font-semibold">Код</th>
                  <th className="py-3.5 px-6 font-semibold">Гість</th>
                  <th className="py-3.5 px-6 font-semibold">Об’єкт / Послуга</th>
                  <th className="py-3.5 px-6 font-semibold">Сума</th>
                  <th className="py-3.5 px-6 font-semibold">Статус</th>
                  <th className="py-3.5 px-6 text-right font-semibold">Дія</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1E]/10">
                {recentOrders.map((ord) => {
                  const isPending =
                    ord.status === 'PENDING_APPROVAL' ||
                    ord.status === 'PENDING_CONFIRMATION';
                  return (
                    <tr key={ord.id} className="hover:bg-[#F5F5F7]/60 transition-colors">
                      <td className="py-4 px-6 font-mono font-semibold text-[#1A1A1E]">
                        #{ord.id.slice(0, 8)}
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-semibold text-[#1A1A1E]">{ord.guestName}</div>
                        <div className="text-[11px] text-stone-500 tabular-nums mt-0.5">
                          {ord.guestPhone}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        {ord.items?.map((it) => (
                          <div key={it.id} className="text-[#1A1A1E] font-medium">
                            {it.accommodation?.name || it.service?.name || 'Послуга'}
                          </div>
                        ))}
                      </td>
                      <td className="py-4 px-6 font-bold text-[#1A1A1E] tabular-nums">
                        {formatPrice(Number(ord.totalPrice) || 0)}
                      </td>
                      <td className="py-4 px-6">
                        {isPending ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-amber-50 text-amber-900 border border-amber-200">
                            Очікує підтвердження
                          </span>
                        ) : ord.status === 'CONFIRMED' || ord.status === 'PAID' ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-[#C09A18]/15 text-[#8F7210] border border-[#C09A18]/30">
                            Підтверджено
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-lg text-[11px] font-semibold bg-stone-100 text-stone-700">
                            {ord.status}
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-right">
                        {isPending ? (
                          <Button
                            size="sm"
                            variant="ochre"
                            onClick={() => handleQuickConfirm(ord.id)}
                            className="h-8 text-xs gap-1 rounded-lg"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Підтвердити</span>
                          </Button>
                        ) : (
                          <Button asChild size="sm" variant="ghost" className="h-8 text-xs rounded-lg hover:bg-[#ECECEE]">
                            <Link href="/dashboard/orders">Відкрити</Link>
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CreateLocationModal
        isOpen={isCreateLocationOpen}
        onOpenChange={setIsCreateLocationOpen}
        onSuccess={(newLoc) => {
          refetchLocations();
          if (newLoc?.id) {
            setActiveLocationId(newLoc.id);
          }
        }}
      />
    </div>
  );
}
