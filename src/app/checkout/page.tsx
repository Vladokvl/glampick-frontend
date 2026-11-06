'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { ordersApi } from '@/lib/api/orders';
import { paymentsApi } from '@/lib/api/payments';
import { useBookingStore } from '@/stores/bookingStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookingType, PaymentType, CreateOrderDto, OrderResponse } from '@/lib/types';
import { CheckoutForm } from '@/components/checkout/CheckoutForm';
import { CheckoutSummary } from '@/components/checkout/CheckoutSummary';
import { PaymentModal } from '@/components/modals/PaymentModal';

export default function CheckoutPage() {
  const router = useRouter();
  const {
    location,
    accommodation,
    checkInDate,
    checkOutDate,
    guestsCount,
    selectedAddons,
    pricing,
    guestName,
    guestEmail,
    guestPhone,
    notes,
    setGuestInfo,
    resetBooking,
  } = useBookingStore();

  const [name, setName] = useState(guestName || '');
  const [email, setEmail] = useState(guestEmail || '');
  const [phone, setPhone] = useState(guestPhone || '+380');
  const [userNotes, setUserNotes] = useState(notes || '');

  const [bookingType, setBookingType] = useState<BookingType>('ONLINE_PAYMENT');
  const [paymentType, setPaymentType] = useState<PaymentType>('DEPOSIT');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<OrderResponse | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  const locationId = location?.id || accommodation?.locationId || (selectedAddons[0]?.addon as any)?.locationId || '';

  const { data: config } = useQuery({
    queryKey: ['checkout-config', locationId],
    queryFn: () => ordersApi.getCheckoutConfig(locationId),
    enabled: !!locationId,
  });

  // Синхронізація доступних способів оплати та типу бронювання з налаштуваннями локації
  useEffect(() => {
    if (!config) return;
    if (config.allowOnlineBooking === false && config.allowManualBooking) {
      setBookingType('MANUAL_CONFIRMATION');
    } else if (config.allowOnlineBooking !== false && !config.allowManualBooking) {
      setBookingType('ONLINE_PAYMENT');
    }

    if (!config.allowDeposit && paymentType === 'DEPOSIT') {
      setPaymentType('FULL');
    }
  }, [config, paymentType]);

  const depositPercent = config?.depositPercent || 30;
  const totalPrice = pricing?.finalPrice || 4500;
  const depositAmount = Math.round(((totalPrice * depositPercent) / 100) * 100) / 100;
  const payNowAmount = paymentType === 'DEPOSIT' ? depositAmount : totalPrice;

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationId) {
      toast.error('Помилка: не вдалося визначити комплекс для оформлення бронювання.');
      return;
    }
    if (!name.trim() || !phone.trim() || phone.length < 10) {
      toast.error('Будь ласка, вкажіть ваше ім’я та коректний номер телефону.');
      return;
    }
    const cleanEmail = email.trim();
    if (cleanEmail && (!cleanEmail.includes('@') || !cleanEmail.includes('.'))) {
      toast.error('Будь ласка, вкажіть коректну адресу електронної пошти або залиште поле порожнім.');
      return;
    }

    setIsSubmitting(true);
    setGuestInfo({ guestName: name, guestEmail: cleanEmail, guestPhone: phone, notes: userNotes });

    try {
      const defaultDate = checkInDate || new Date().toISOString().split('T')[0];

      const services = selectedAddons.flatMap((item) => {
        const dates = item.selectedDates && item.selectedDates.length > 0
          ? item.selectedDates
          : [defaultDate.split('T')[0]];

        const time = item.readyTime || item.slotStartTime || item.addon.defaultReadyTime || '18:00';

        return dates.map((d) => ({
          serviceId: item.addon.serviceId,
          date: d.split('T')[0],
          slotStartTime: time,
          ...(item.slotEndTime ? { slotEndTime: item.slotEndTime } : {}),
          isUnlimitedDay: Boolean(item.addon.isUnlimitedTime),
          guestCount: guestsCount || 1,
          optionIds: item.selectedOptionIds || [],
        }));
      });

      const orderPayload: CreateOrderDto = {
        locationId,
        guestName: name.trim(),
        guestEmail: cleanEmail || undefined,
        guestPhone: phone.trim(),
        notes: userNotes.trim() || undefined,
        bookingType,
        paymentType,
        ...(accommodation && checkInDate && checkOutDate
          ? {
              accommodationId: accommodation.id,
              checkInDate: checkInDate.split('T')[0],
              checkOutDate: checkOutDate.split('T')[0],
              guestCount: guestsCount || 1,
            }
          : {}),
        ...(services.length > 0 ? { services } : {}),
      };

      const order = await ordersApi.createOrder(orderPayload);

      if (typeof window !== 'undefined') {
        const saved = JSON.parse(localStorage.getItem('glampick_saved_tokens') || '[]');
        if (!saved.includes(order.cancellationSecretToken)) {
          saved.push(order.cancellationSecretToken);
          localStorage.setItem('glampick_saved_tokens', JSON.stringify(saved));
        }
      }

      setCreatedOrder(order);

      if (bookingType === 'MANUAL_CONFIRMATION') {
        toast.success('Заявку на бронювання успішно створено!');
        resetBooking();
        router.push(`/booking/${order.cancellationSecretToken}`);
      } else {
        setShowPaymentModal(true);
      }
    } catch (err: any) {
      const apiMsg = err?.response?.data?.message;
      const detailedMsg = Array.isArray(apiMsg)
        ? apiMsg.join(', ')
        : apiMsg || err?.message || 'Спробуйте ще раз';
      toast.error(`Помилка створення замовлення: ${detailedMsg}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSimulateMockPayment = async () => {
    if (!createdOrder) return;
    setIsPaying(true);
    try {
      await paymentsApi.simulateMockSuccess(createdOrder.id);
      toast.success('Оплату успішно підтверджено!');
      resetBooking();
      router.push(`/booking/${createdOrder.cancellationSecretToken}`);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Помилка підтвердження оплати';
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setIsPaying(false);
    }
  };

  const handlePayViaWayForPay = async () => {
    if (!createdOrder) return;
    setIsPaying(true);
    try {
      const res = await paymentsApi.initiate(createdOrder.id, 'WAYFORPAY');
      if (res.checkoutUrl) {
        resetBooking();
        window.location.href = res.checkoutUrl;
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Помилка ініціалізації WayForPay';
      toast.error(Array.isArray(msg) ? msg[0] : msg);
      setIsPaying(false);
    }
  };

  const handlePayViaMonobank = async () => {
    if (!createdOrder) return;
    try {
      const res = await paymentsApi.initiate(createdOrder.id, 'MONOBANK');
      if (res.checkoutUrl) window.location.href = res.checkoutUrl;
    } catch {
      toast.info('У тестовому режимі скористайтеся кнопкою оплати через WayForPay або швидкою симуляцією.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F4EF] py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.back()}
            className="gap-2 text-[#161618]/70 hover:text-[#161618] hover:bg-black/5 cursor-pointer font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            Повернутися назад
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[#161618]/10 bg-white p-6 shadow-sm mb-6">
              <Badge className="mb-2 bg-[#C09A18] text-white border-0 text-xs font-semibold">
                Швидкий чекаут
              </Badge>
              <h1 className="text-2xl font-bold text-[#161618] tracking-tight">Оформлення бронювання</h1>
              <p className="mt-1 text-sm text-[#161618]/60">
                Реєстрація не потрібна. Ви отримаєте персональний електронний квиток гостя.
              </p>
            </div>

          <CheckoutForm
            name={name}
            setName={setName}
            email={email}
            setEmail={setEmail}
            phone={phone}
            setPhone={setPhone}
            notes={userNotes}
            setNotes={setUserNotes}
            bookingType={bookingType}
            setBookingType={setBookingType}
            paymentType={paymentType}
            setPaymentType={setPaymentType}
            config={config}
            totalPrice={totalPrice}
            depositAmount={depositAmount}
            depositPercent={depositPercent}
            payNowAmount={payNowAmount}
            isSubmitting={isSubmitting}
            onSubmit={handleSubmitOrder}
          />
        </div>

        <div className="lg:col-span-5 sticky top-24">
          <CheckoutSummary
            location={location}
            accommodation={accommodation}
            checkInDate={checkInDate}
            checkOutDate={checkOutDate}
            guestsCount={guestsCount}
            selectedAddons={selectedAddons}
            totalPrice={totalPrice}
            payNowAmount={payNowAmount}
            bookingType={bookingType}
          />
        </div>
      </div>

      <PaymentModal
        isOpen={showPaymentModal}
        onOpenChange={setShowPaymentModal}
        order={createdOrder}
        payNowAmount={payNowAmount}
        isPaying={isPaying}
        onSimulateMockPayment={handleSimulateMockPayment}
        onPayViaWayForPay={handlePayViaWayForPay}
        onPayViaMonobank={handlePayViaMonobank}
      />
      </div>
    </div>
  );
}
