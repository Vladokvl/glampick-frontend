'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  MapPin,
  Phone,
  Share2,
  ArrowLeft,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { ordersApi } from '@/lib/api/orders';
import { paymentsApi } from '@/lib/api/payments';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CancelBookingModal } from '@/components/modals/CancelBookingModal';
import { PaymentModal } from '@/components/modals/PaymentModal';
import { BookingItemsList } from '@/components/booking/BookingItemsList';
import { BookingUpsellSection } from '@/components/booking/BookingUpsellSection';
import { parseISO, format, addDays, isBefore } from 'date-fns';

function formatShortDate(dateStr?: string) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
    if (isNaN(d.getTime())) return dateStr;
    const day = d.getDate();
    const months = ['січ', 'лют', 'бер', 'кві', 'тра', 'чер', 'лип', 'сер', 'вер', 'жов', 'лис', 'гру'];
    const weekdays = ['Нд', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
    return `${day} ${months[d.getMonth()]} (${weekdays[d.getDay()]})`;
  } catch {
    return dateStr;
  }
}

export default function GuestBookingTicketPage() {
  const params = useParams();
  const router = useRouter();
  const token = params.token as string;

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  // Стан для дозамовлення послуги
  const [selectedUpsellServiceId, setSelectedUpsellServiceId] = useState<string | null>(null);
  const [selectedUpsellDate, setSelectedUpsellDate] = useState<string>('');
  const [selectedUpsellTime, setSelectedUpsellTime] = useState<string>('18:00');
  const [isAddingItem, setIsAddingItem] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && token) {
      const saved = JSON.parse(localStorage.getItem('glampick_saved_tokens') || '[]');
      if (!saved.includes(token)) {
        saved.push(token);
        localStorage.setItem('glampick_saved_tokens', JSON.stringify(saved));
      }
    }
  }, [token]);

  const { data: order, isLoading, refetch } = useQuery({
    queryKey: ['order-token', token],
    queryFn: async () => {
      try {
        return await ordersApi.getOrderByToken(token);
      } catch {
        return null;
      }
    },
  });

  const ord = order;

  // Знахідка першого житлового елементу в замовленні
  const accItem = useMemo(() => {
    return ord?.items?.find((i: any) => i.accommodationId || i.accommodation || i.type === 'ACCOMMODATION');
  }, [ord?.items]);

  // Доступні послуги для добронювання
  const availableServices = useMemo(() => {
    if (!accItem?.accommodation?.services) return [];
    return accItem.accommodation.services.map((link: any) => {
      const s = link.service;
      const price = link.isFreeWithStay ? 0 : link.specialPrice ?? s.price;
      return {
        id: s.id,
        name: s.name,
        description: s.description,
        price,
        isFreeWithStay: link.isFreeWithStay,
        isUnlimitedTime: s.isUnlimitedTime,
        defaultReadyTime: link.defaultReadyTime,
        usageRules: link.usageRules,
        options: s.options || [],
      };
    });
  }, [accItem]);

  // Днів проживання для вибору дати сеансу
  const stayDates = useMemo(() => {
    if (!accItem?.startDate || !accItem?.endDate) return [];
    try {
      const start = parseISO(accItem.startDate.split('T')[0]);
      const end = parseISO(accItem.endDate.split('T')[0]);
      const dates: string[] = [];
      let cur = start;
      while (isBefore(cur, end)) {
        dates.push(format(cur, 'yyyy-MM-dd'));
        cur = addDays(cur, 1);
      }
      return dates;
    } catch {
      return [];
    }
  }, [accItem]);

  useEffect(() => {
    if (stayDates.length > 0 && !selectedUpsellDate) {
      setSelectedUpsellDate(stayDates[0]);
    }
  }, [stayDates, selectedUpsellDate]);

  // Автоматичне підтвердження після успішного повернення з WayForPay
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const urlParams = new URLSearchParams(window.location.search);
    const paymentStatus = urlParams.get('payment');

    if (paymentStatus === 'wfp_success' && ord && ord.status === 'PENDING_PAYMENT') {
      const confirmPayment = async () => {
        try {
          await paymentsApi.simulateMockSuccess(ord.id);
          toast.success('Оплату через WayForPay успішно здійснено! Бронювання підтверджено.');
          await refetch();
          const newUrl = window.location.pathname;
          window.history.replaceState({}, '', newUrl);
        } catch (err: any) {
          toast.error('Помилка оновлення статусу оплати: ' + (err?.message || 'спробуйте ще раз'));
        }
      };
      confirmPayment();
    }
  }, [ord, refetch]);

  // Перевірка політики скасування
  const cancellationCheck = useMemo(() => {
    if (!ord) return { canCancel: false, freeHours: 24, policyText: null };
    const freeHours = (ord.location as any)?.freeCancellationHours ?? 24;
    const policyText = (ord.location as any)?.cancellationPolicyText;

    if (!ord.items || ord.items.length === 0) {
      return { canCancel: true, freeHours, policyText };
    }

    const firstStart = ord.items.reduce((earliest: Date, it: any) => {
      const rawDate = it.startDate || it.startTime;
      if (!rawDate) return earliest;
      const d = new Date(rawDate);
      return d < earliest ? d : earliest;
    }, new Date(ord.items[0]?.startDate || ord.items[0]?.startTime || new Date()));

    const hoursUntilStart = (firstStart.getTime() - Date.now()) / (1000 * 60 * 60);
    const canCancel = hoursUntilStart >= freeHours;

    return { canCancel, freeHours, policyText };
  }, [ord]);

  const handleCancelBooking = async (secret?: string, reason?: string) => {
    setIsCancelling(true);
    try {
      const res = await ordersApi.cancelOrderByToken(token, secret, reason);
      await refetch();
      setShowCancelModal(false);
      if (res?.isRefundRequest) {
        toast.success(res.message || 'Запит на повернення надіслано хосту.');
      } else {
        toast.success('Бронювання успішно скасовано.');
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Не вдалося скасувати замовлення. Зв’яжіться з хостом.');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleAddUpsellItem = async (service: any) => {
    if (!selectedUpsellDate) {
      toast.error('Оберіть дату сеансу');
      return;
    }

    setIsAddingItem(true);
    try {
      await ordersApi.addServiceItemByToken(token, {
        serviceId: service.id,
        date: selectedUpsellDate,
        slotStartTime: selectedUpsellTime,
        isUnlimitedDay: Boolean(service.isUnlimitedTime),
      });

      toast.success(`${service.name} успішно додано до вашого проживання!`);
      setSelectedUpsellServiceId(null);
      await refetch();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Не вдалося додати послугу. Можливо, обраний час зайнятий.');
    } finally {
      setIsAddingItem(false);
    }
  };

  const handleSimulateMockPayment = async () => {
    if (!ord) return;
    setIsPaying(true);
    try {
      await paymentsApi.simulateMockSuccess(ord.id);
      toast.success('Оплату успішно підтверджено!');
      setShowPaymentModal(false);
      refetch();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Помилка підтвердження оплати';
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setIsPaying(false);
    }
  };

  const handlePayViaWayForPay = async () => {
    if (!ord) return;
    setIsPaying(true);
    try {
      const res = await paymentsApi.initiate(ord.id, 'WAYFORPAY');
      if (res.checkoutUrl) {
        window.location.href = res.checkoutUrl;
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Помилка ініціалізації WayForPay';
      toast.error(Array.isArray(msg) ? msg[0] : msg);
      setIsPaying(false);
    }
  };

  const handlePayViaMonobank = async () => {
    if (!ord) return;
    try {
      const res = await paymentsApi.initiate(ord.id, 'MONOBANK');
      if (res.checkoutUrl) window.location.href = res.checkoutUrl;
    } catch {
      toast.info('У тестовому режимі скористайтеся кнопкою оплати через WayForPay або швидкою симуляцією.');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return <Badge variant="success" className="bg-emerald-800 text-white text-xs px-3 py-1">Підтверджено</Badge>;
      case 'PENDING_CONFIRMATION':
      case 'PENDING_APPROVAL':
        return <Badge variant="secondary" className="bg-amber-100 text-amber-900 text-xs px-3 py-1">Очікує підтвердження хоста</Badge>;
      case 'PENDING_PAYMENT':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-900 text-xs px-3 py-1">Очікує оплати</Badge>;
      case 'CANCELLED':
        return <Badge variant="destructive" className="text-xs px-3 py-1">Скасовано</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-800 mx-auto mb-4" />
        <p className="text-stone-600 font-medium">Завантаження інформації про квиток...</p>
      </div>
    );
  }

  if (!ord) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <XCircle className="mx-auto h-12 w-12 text-rose-500 mb-4" />
        <h2 className="text-2xl font-bold text-stone-900 mb-2">Бронювання не знайдено</h2>
        <p className="text-stone-600 mb-6">
          Посилання на квиток недійсне, замовлення було скасовано або термін дії вичерпано.
        </p>
        <Button onClick={() => router.push('/')} className="bg-emerald-800 text-white hover:bg-emerald-900">
          На головну
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {ord.status === 'PENDING_PAYMENT' && (
        <div className="mb-6 rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 text-amber-600 flex-shrink-0" />
            <div>
              <h3 className="font-bold text-amber-900">Замовлення очікує оплати</h3>
              <p className="text-xs text-amber-700">
                Слот заброньовано на 15 хвилин. Завершіть оплату для остаточного підтвердження.
              </p>
            </div>
          </div>
          <Button
            onClick={() => setShowPaymentModal(true)}
            className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold shadow-md whitespace-nowrap cursor-pointer"
          >
            Оплатити зараз
          </Button>
        </div>
      )}

      {ord.refundStatus === 'REQUESTED' && (
        <div className="mb-6 rounded-2xl border-2 border-amber-400 bg-amber-50 p-5 flex items-center gap-3">
          <AlertTriangle className="h-6 w-6 text-amber-600 flex-shrink-0" />
          <div>
            <h3 className="font-bold text-amber-900">Запит на повернення коштів на розгляді</h3>
            <p className="text-xs text-amber-700">
              Ви подали запит на скасування замовлення. Адміністрація комплексу перевіряє умови повернення.
              {ord.refundAmount !== undefined && ord.refundAmount !== null && (
                <span className="font-semibold block mt-0.5">Очікувана сума: {ord.refundAmount} ₴</span>
              )}
            </p>
          </div>
        </div>
      )}

      {ord.refundStatus === 'APPROVED' && (
        <div className="mb-6 rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-5 flex items-center gap-3">
          <AlertTriangle className="h-6 w-6 text-emerald-600 flex-shrink-0" />
          <div>
            <h3 className="font-bold text-emerald-900">Повернення коштів схвалено</h3>
            <p className="text-xs text-emerald-700">
              Адміністратор підтвердив скасування та повернення коштів.
            </p>
          </div>
        </div>
      )}

      {ord.refundStatus === 'REJECTED' && (
        <div className="mb-6 rounded-2xl border-2 border-rose-400 bg-rose-50 p-5 flex items-center gap-3">
          <AlertTriangle className="h-6 w-6 text-rose-600 flex-shrink-0" />
          <div>
            <h3 className="font-bold text-rose-900">Запит на повернення коштів відхилено</h3>
            <p className="text-xs text-rose-700">
              {ord.refundHostNote || 'Адміністратор відхилив запит згідно з правилами скасування.'}
            </p>
          </div>
        </div>
      )}

      <div className="mb-6 flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            const locId = (ord as any).locationId || ord.location?.id;
            if (locId) {
              router.push(`/locations/${locId}`);
            } else {
              router.push('/');
            }
          }}
          className="gap-2 text-stone-600 hover:text-stone-900 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {ord.location?.name ? `До комплексу ${ord.location.name}` : 'На головну'}
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            if (navigator.clipboard) {
              navigator.clipboard.writeText(window.location.href);
              toast.success('Посилання на квиток скопійовано в буфер обміну');
            }
          }}
          className="gap-1.5 text-xs"
        >
          <Share2 className="h-3.5 w-3.5" />
          Поділитися квитком
        </Button>
      </div>

      <div className="overflow-hidden rounded-3xl border-2 border-stone-200 bg-white shadow-xl">
        {/* Шапка квитка */}
        <div className="bg-stone-900 p-6 sm:p-8 text-white relative overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Електронний квиток гостя
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
                Замовлення #{ord.id.slice(0, 8).toUpperCase()}
              </h1>
            </div>
            <div>{getStatusBadge(ord.status)}</div>
          </div>
          <p className="mt-2 text-xs text-stone-400">
            Створено: {ord.createdAt ? new Date(ord.createdAt).toLocaleString('uk-UA') : 'Нещодавно'}
          </p>
        </div>

        <div className="p-6 sm:p-8 space-y-8">
          {/* Локація і контакти */}
          <div className="rounded-2xl border border-stone-200 bg-stone-50/70 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs text-stone-500 font-semibold uppercase tracking-wider">Комплекс</span>
              <h2 className="text-lg font-bold text-stone-900 mt-0.5">
                {ord.location?.name || 'Обраний комплекс'}
              </h2>
              <p className="text-xs text-stone-600 flex items-center gap-1 mt-1">
                <MapPin className="h-3.5 w-3.5 text-emerald-800" />
                {ord.location?.address}{ord.location?.city ? `, ${ord.location.city}` : ''}
              </p>
            </div>

            {ord.location?.phone && (
              <div className="sm:text-right">
                <span className="text-xs text-stone-500">Контакт адміністратора:</span>
                <p className="font-bold text-stone-900 flex items-center sm:justify-end gap-1.5 text-sm mt-0.5">
                  <Phone className="h-3.5 w-3.5 text-emerald-800" />
                  <a href={`tel:${ord.location.phone}`} className="hover:underline hover:text-amber-800 transition-colors">
                    {ord.location.phone}
                  </a>
                </p>
              </div>
            )}
          </div>

          {/* Склад замовлення та фінансовий розрахунок */}
          <BookingItemsList order={ord} formatShortDate={formatShortDate} />

          {/* UPSELL: Дозамовлення чану або сауни до проживання */}
          {ord.status !== 'CANCELLED' && accItem && (
            <BookingUpsellSection
              availableServices={availableServices}
              selectedUpsellServiceId={selectedUpsellServiceId}
              selectedUpsellDate={selectedUpsellDate}
              selectedUpsellTime={selectedUpsellTime}
              stayDates={stayDates}
              isAddingItem={isAddingItem}
              onSelectService={(id, defaultTime) => {
                setSelectedUpsellServiceId(id);
                setSelectedUpsellTime(defaultTime);
              }}
              onCancelSelection={() => setSelectedUpsellServiceId(null)}
              onSelectDate={(d) => setSelectedUpsellDate(d)}
              onSelectTime={(t) => setSelectedUpsellTime(t)}
              onConfirmAdd={handleAddUpsellItem}
              formatShortDate={formatShortDate}
            />
          )}

          {/* Політика скасування */}
          {ord.status !== 'CANCELLED' && (
            <div className="border-t border-stone-200 pt-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-stone-600">
                    Правила скасування
                  </h4>
                  <p className="text-xs text-stone-500 mt-1 max-w-xl">
                    {cancellationCheck.policyText ||
                      `Безкоштовне самостійне скасування можливе не пізніше ніж за ${cancellationCheck.freeHours} год. до заїзду.`}
                  </p>
                </div>

                {cancellationCheck.canCancel ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowCancelModal(true)}
                    className="text-red-700 border-red-200 hover:bg-red-50 shrink-0"
                  >
                    <XCircle className="h-4 w-4 mr-1.5" />
                    Скасувати бронювання
                  </Button>
                ) : (
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-center gap-2 max-w-md">
                    <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0" />
                    <span>
                      Термін безкоштовного онлайн-скасування вичерпано (менше {cancellationCheck.freeHours} год. до початку). Для скасування зв’яжіться з адміністрацією комплексу за тел. {ord.location?.phone || ''}.
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <CancelBookingModal
        isOpen={showCancelModal}
        onOpenChange={setShowCancelModal}
        orderId={ord.id}
        isCancelling={isCancelling}
        isSecretOwner={ord.isSecretOwner}
        isPaid={ord.paymentStatus === 'PAID' || ord.paymentStatus === 'DEPOSIT_PAID' || ord.status === 'CONFIRMED'}
        onConfirmCancel={handleCancelBooking}
      />

      <PaymentModal
        isOpen={showPaymentModal}
        onOpenChange={setShowPaymentModal}
        order={ord}
        payNowAmount={ord.depositAmount || Number(ord.totalPrice)}
        isPaying={isPaying}
        onSimulateMockPayment={handleSimulateMockPayment}
        onPayViaWayForPay={handlePayViaWayForPay}
        onPayViaMonobank={handlePayViaMonobank}
      />
    </div>
  );
}
