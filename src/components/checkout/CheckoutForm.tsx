'use client';

import React from 'react';
import Link from 'next/link';
import { CreditCard, PhoneCall, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BookingType, PaymentType, CheckoutConfig } from '@/lib/types';
import { formatPrice } from '@/lib/utils';

interface CheckoutFormProps {
  name: string;
  setName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  notes: string;
  setNotes: (v: string) => void;
  bookingType: BookingType;
  setBookingType: (v: BookingType) => void;
  paymentType: PaymentType;
  setPaymentType: (v: PaymentType) => void;
  config?: CheckoutConfig;
  totalPrice: number;
  depositAmount: number;
  depositPercent: number;
  payNowAmount: number;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function CheckoutForm({
  name,
  setName,
  email,
  setEmail,
  phone,
  setPhone,
  notes,
  setNotes,
  bookingType,
  setBookingType,
  paymentType,
  setPaymentType,
  config,
  totalPrice,
  depositAmount,
  depositPercent,
  payNowAmount,
  isSubmitting,
  onSubmit,
}: CheckoutFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      {/* 1. Contacts */}
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-stone-900">1. Контактні дані гостя</h2>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">
            Прізвище та ім’я *
          </label>
          <Input
            type="text"
            required
            placeholder="Олександр Шевченко"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Номер телефону *
            </label>
            <Input
              type="tel"
              required
              placeholder="+380501234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">
              Email (необов’язково, для квитка)
            </label>
            <Input
              type="email"
              placeholder="guest@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-stone-700 mb-1">
            Побажання / час прибуття (необов’язково)
          </label>
          <textarea
            rows={3}
            className="flex w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700"
            placeholder="Орієнтовно будемо о 16:00, підготуйте чан на 19:00..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
      </div>

      {/* 2. Booking Type */}
      {(() => {
        const allowOnline = config?.allowOnlineBooking !== false;
        const allowManual = Boolean(config?.allowManualBooking);

        return (
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-bold text-stone-900">2. Спосіб оформлення</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {allowOnline && (
                <label
                  className={`flex flex-col p-4 rounded-xl border cursor-pointer transition-all ${
                    bookingType === 'ONLINE_PAYMENT'
                      ? 'border-emerald-800 bg-emerald-50/50 shadow-xs'
                      : 'border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
                      <CreditCard className="h-4 w-4 text-emerald-800" />
                      Миттєва онлайн-оплата
                    </span>
                    <input
                      type="radio"
                      name="bookingType"
                      checked={bookingType === 'ONLINE_PAYMENT'}
                      onChange={() => setBookingType('ONLINE_PAYMENT')}
                      className="text-emerald-800"
                    />
                  </div>
                  <p className="text-xs text-stone-500 leading-snug">
                    Слот бронюється одразу. Безпечна оплата банківською карткою онлайн.
                  </p>
                </label>
              )}

              {allowManual && (
                <label
                  className={`flex flex-col p-4 rounded-xl border cursor-pointer transition-all ${
                    bookingType === 'MANUAL_CONFIRMATION'
                      ? 'border-amber-700 bg-amber-50/50 shadow-xs'
                      : 'border-stone-200 hover:bg-stone-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-sm text-stone-900 flex items-center gap-1.5">
                      <PhoneCall className="h-4 w-4 text-amber-700" />
                      Запит без оплати
                    </span>
                    <input
                      type="radio"
                      name="bookingType"
                      checked={bookingType === 'MANUAL_CONFIRMATION'}
                      onChange={() => setBookingType('MANUAL_CONFIRMATION')}
                      className="text-amber-700"
                    />
                  </div>
                  <p className="text-xs text-stone-500 leading-snug">
                    Без оплати карткою зараз. Господар зв'яжеться з вами та надішле реквізити / посилання на оплату.
                  </p>
                </label>
              )}
            </div>
          </div>
        );
      })()}

      {/* 3. Payment Amount (Only if ONLINE_PAYMENT) */}
      {bookingType === 'ONLINE_PAYMENT' && (
        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-stone-900">3. Сума до сплати зараз</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {config?.allowDeposit && (
              <label
                className={`flex flex-col p-4 rounded-xl border cursor-pointer transition-all ${
                  paymentType === 'DEPOSIT'
                    ? 'border-emerald-800 bg-emerald-50/50 shadow-xs'
                    : 'border-stone-200 hover:bg-stone-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-sm text-stone-900">
                    Завдаток {depositPercent}%
                  </span>
                  <input
                    type="radio"
                    name="paymentType"
                    checked={paymentType === 'DEPOSIT'}
                    onChange={() => setPaymentType('DEPOSIT')}
                    className="text-emerald-800"
                  />
                </div>
                <span className="text-lg font-extrabold text-emerald-900">
                  {formatPrice(depositAmount)}
                </span>
                <p className="mt-1 text-[11px] text-stone-500">
                  Решта {formatPrice(totalPrice - depositAmount)} сплачується при заселенні.
                </p>
              </label>
            )}

            <label
              className={`flex flex-col p-4 rounded-xl border cursor-pointer transition-all ${
                paymentType === 'FULL'
                  ? 'border-emerald-800 bg-emerald-50/50 shadow-xs'
                  : 'border-stone-200 hover:bg-stone-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-bold text-sm text-stone-900">100% Повна оплата</span>
                <input
                  type="radio"
                  name="paymentType"
                  checked={paymentType === 'FULL'}
                  onChange={() => setPaymentType('FULL')}
                  className="text-emerald-800"
                />
              </div>
              <span className="text-lg font-extrabold text-emerald-900">
                {formatPrice(totalPrice)}
              </span>
              <p className="mt-1 text-[11px] text-stone-500">
                Повний розрахунок онлайн, без турбот на місці.
              </p>
            </label>
          </div>
        </div>
      )}

      <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-stone-50 border border-stone-200 text-xs text-stone-600">
        <input
          type="checkbox"
          id="termsConsent"
          required
          className="mt-0.5 rounded border-stone-300 text-[#C09A18] focus:ring-[#C09A18] cursor-pointer"
        />
        <label htmlFor="termsConsent" className="cursor-pointer leading-relaxed">
          Я погоджуюся з{' '}
          <Link href="/terms" target="_blank" className="font-semibold text-[#1A1A1E] underline hover:text-[#C09A18]">
            Публічною офертою
          </Link>
          ,{' '}
          <Link href="/privacy" target="_blank" className="font-semibold text-[#1A1A1E] underline hover:text-[#C09A18]">
            Політикою конфіденційності
          </Link>{' '}
          та{' '}
          <Link href="/refund" target="_blank" className="font-semibold text-[#1A1A1E] underline hover:text-[#C09A18]">
            Правилами повернення коштів
          </Link>
          .
        </label>
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        size="lg"
        className="w-full justify-center gap-2 text-base font-bold h-12 rounded-xl bg-[#161618] hover:bg-black text-white cursor-pointer shadow-md disabled:opacity-50"
      >
        <span>
          {bookingType === 'ONLINE_PAYMENT'
            ? `Перейти до оплати (${formatPrice(payNowAmount)})`
            : 'Надіслати заявку на підтвердження'}
        </span>
        <ArrowRight className="h-5 w-5" />
      </Button>
    </form>
  );
}
