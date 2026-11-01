'use client';

import React, { useState, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Clock, ArrowRight, ArrowLeft, Calendar, Flame, ShieldCheck, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { catalogApi } from '@/lib/api/catalog';
import { availabilityApi } from '@/lib/api/availability';
import { ServiceDayCalendarPicker } from '@/components/booking/ServiceDayCalendarPicker';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { formatPrice, formatDuration } from '@/lib/utils';
import { useBookingStore } from '@/stores/bookingStore';
import { ServiceSlot } from '@/lib/types';
import { useLocationSocket } from '@/hooks/useLocationSocket';
import { DEMO_SERVICE } from '@/lib/mocks/demoData';
import { format } from 'date-fns';

function BookServiceContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const serviceId = params.id as string;
  const locationIdFromQuery = searchParams.get('locationId');

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedSlot, setSelectedSlot] = useState<ServiceSlot | null>(null);
  const [selectedOptionIds, setSelectedOptionIds] = useState<string[]>([]);
  const [durationMinutes, setDurationMinutes] = useState<number | null>(null);

  const { data: service, isLoading: isSrvLoading, isError: isSrvError } = useQuery({
    queryKey: ['service', serviceId],
    queryFn: async () => {
      if (serviceId.startsWith('demo-')) {
        return DEMO_SERVICE;
      }
      return catalogApi.getService(serviceId);
    },
  });

  const srv = service || DEMO_SERVICE;
  const baseDuration = srv.durationMinutes || 120;
  const currentDuration = durationMinutes ?? baseDuration;

  const targetLocationId = srv.locationId || locationIdFromQuery;
  const { data: locationData } = useQuery({
    queryKey: ['location', targetLocationId],
    queryFn: () => catalogApi.getLocation(targetLocationId!),
    enabled: !!targetLocationId,
  });

  useLocationSocket({ locationId: targetLocationId || undefined });

  const { data: slotsData, isLoading: isSlotsLoading } = useQuery({
    queryKey: ['service-slots', serviceId, selectedDate, currentDuration],
    queryFn: async () => {
      try {
        return await availabilityApi.getServiceSlots(serviceId, selectedDate, currentDuration);
      } catch {
        return {
          serviceId,
          date: selectedDate,
          slots: [],
        };
      }
    },
  });

  const rawSlots = slotsData?.slots || [];
  // У режимі DYNAMIC_STEP показуємо лише доступні старти, щоб не перевантажувати гостя зайнятими мікро-слотами
  const visibleSlots = srv.slotMode === 'DYNAMIC_STEP'
    ? rawSlots.filter((s) => s.isAvailable)
    : rawSlots;

  const pricePerExtraHour = Number(srv.pricePerExtraHour || 0);
  const extraHours = Math.max(0, Math.ceil((currentDuration - baseDuration) / 60));
  const extraHoursPrice = extraHours * pricePerExtraHour;

  const optionsPrice = (srv.options || [])
    .filter((opt) => selectedOptionIds.includes(opt.id))
    .reduce((sum, opt) => sum + opt.price, 0);

  const totalPrice = Number(srv.price) + extraHoursPrice + optionsPrice;

  // Можливі варіанти тривалості сеансу
  const durationOptions = [
    { minutes: baseDuration, label: `${baseDuration / 60} години (стандарт)`, extraPrice: 0 },
    ...(pricePerExtraHour > 0
      ? [
          {
            minutes: baseDuration + 60,
            label: `${(baseDuration + 60) / 60} години`,
            extraPrice: pricePerExtraHour,
          },
          {
            minutes: baseDuration + 120,
            label: `${(baseDuration + 120) / 60} години`,
            extraPrice: pricePerExtraHour * 2,
          },
        ]
      : []),
  ];

  const handleToggleOption = (id: string) => {
    setSelectedOptionIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleProceed = () => {
    if (!selectedSlot) {
      toast.error('Будь ласка, оберіть вільний слот часу.');
      return;
    }

    useBookingStore.setState({
      location: locationData || (srv as any).location || null,
      accommodation: null,
      selectedAddons: [
        {
          addon: {
            serviceId: srv.id,
            name: srv.name,
            description: srv.description,
            category: srv.category,
            price: srv.price,
            isFreeWithStay: false,
            isUnlimitedTime: false,
            baseDurationMinutes: srv.durationMinutes,
            options: srv.options,
          },
          selectedOptionIds,
          selectedDates: [selectedDate],
          slotStartTime: selectedSlot.startTime,
          slotEndTime: selectedSlot.endTime,
        },
      ],
      checkInDate: selectedDate,
      checkOutDate: selectedDate,
      pricing: {
        basePriceTotal: srv.price + extraHoursPrice,
        extraGuestsFee: 0,
        discountAmount: 0,
        finalPrice: totalPrice,
        nightsCount: 0,
        depositAmount: Math.round(totalPrice * 0.3),
        breakdown: [],
      },
    });

    router.push('/checkout');
  };

  if (isSrvLoading) {
    return (
      <div className="min-h-screen bg-[#F3EFEA] flex items-center justify-center p-4">
        <p className="text-stone-500 text-sm">Завантаження послуги...</p>
      </div>
    );
  }

  if (isSrvError || !service) {
    return (
      <div className="min-h-screen bg-[#F3EFEA] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 text-center border border-[#DCD6CC] shadow-sm">
          <h2 className="text-xl font-bold text-stone-900 mb-2">Послугу не знайдено</h2>
          <p className="text-sm text-stone-600 mb-6">
            Можливо, це посилання застаріло або послугу було вимкнено адміністрацією.
          </p>
          <Button onClick={() => router.push('/')} className="bg-[#14291D] text-white">
            Повернутися до каталогу
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <Button variant="ghost" size="sm" onClick={() => router.back()} className="gap-2 text-stone-600">
          <ArrowLeft className="h-4 w-4" />
          Назад до комплексу
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <Badge variant="secondary" className="mb-2 bg-amber-100 text-amber-900">
              {srv.category === 'HOT_TUB' ? 'Гарячий чан на дровах' : 'Релакс-послуга'}
            </Badge>
            <h1 className="text-2xl font-bold text-stone-900">{srv.name}</h1>
            <p className="mt-2 text-sm text-stone-600">{srv.description}</p>
          </div>

          {/* 1. Повноцінний календар вибору дня сеансу */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-800 text-xs font-bold text-white">
                1
              </span>
              <h2 className="text-lg font-bold text-stone-900">Оберіть дату сеансу</h2>
            </div>
            <ServiceDayCalendarPicker
              serviceId={serviceId}
              selectedDate={selectedDate}
              onSelectDate={(date) => {
                setSelectedDate(date);
                setSelectedSlot(null);
              }}
            />
          </div>

          {/* 2. Вибір тривалості сеансу (якщо є доплата за екстра-години) */}
          {durationOptions.length > 1 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-800 text-xs font-bold text-white">
                  2
                </span>
                <div>
                  <h2 className="text-lg font-bold text-stone-900">Тривалість сеансу</h2>
                  <p className="text-xs text-stone-500">
                    Базовий час — {formatDuration(baseDuration)}. Ви можете продовжити відпочинок.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {durationOptions.map((opt) => {
                  const isSelected = currentDuration === opt.minutes;
                  return (
                    <button
                      key={opt.minutes}
                      type="button"
                      onClick={() => {
                        setDurationMinutes(opt.minutes);
                        setSelectedSlot(null);
                      }}
                      className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-amber-800 bg-amber-50/70 shadow-xs ring-1 ring-amber-800'
                          : 'border-stone-200 bg-white hover:border-stone-300'
                      }`}
                    >
                      <div className="font-bold text-stone-900 text-sm">{opt.label}</div>
                      <div className="text-xs text-stone-500 mt-1">
                        {opt.extraPrice > 0 ? `+${formatPrice(opt.extraPrice)}` : 'Входить у вартість'}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Вибір слотів часу */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-800 text-xs font-bold text-white">
                {durationOptions.length > 1 ? 3 : 2}
              </span>
              <h2 className="text-lg font-bold text-stone-900">
                Доступний час початку ({formatDuration(currentDuration)})
              </h2>
            </div>

            {isSlotsLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 rounded-xl bg-stone-100 animate-pulse" />
                ))}
              </div>
            ) : visibleSlots.length === 0 ? (
              <div className="rounded-xl border border-dashed border-stone-300 p-6 text-center">
                <Clock className="h-8 w-8 text-stone-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-stone-700">
                  На обрану дату ({selectedDate}) немає доступних слотів для тривалості {formatDuration(currentDuration)}
                </p>
                <p className="text-xs text-stone-500 mt-1">
                  Спробуйте обрати інший день у календарі вище
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {visibleSlots.map((slot, idx) => {
                  const isSelected = selectedSlot?.startTime === slot.startTime;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={!slot.isAvailable}
                      onClick={() => setSelectedSlot(slot)}
                      className={`p-3 rounded-xl border text-center transition-all ${
                        !slot.isAvailable
                          ? 'border-stone-200 bg-stone-100 text-stone-400 cursor-not-allowed'
                          : isSelected
                          ? 'border-amber-800 bg-amber-800 text-white font-bold shadow-md'
                          : 'border-stone-200 bg-stone-50 hover:border-amber-600 hover:bg-amber-50 text-stone-800 cursor-pointer'
                      }`}
                    >
                      <div className="text-sm font-bold">{slot.startTime} – {slot.endTime}</div>
                      <span className="text-[11px]">
                        {slot.isAvailable ? 'Вільний слот' : 'Зайнято'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4. Супутні опції */}
          {srv.options && srv.options.length > 0 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-bold text-stone-900 mb-3 flex items-center gap-2">
                <Flame className="h-5 w-5 text-amber-700" />
                Додаткові наповнення та віники
              </h2>
              <div className="space-y-3">
                {srv.options.map((opt) => (
                  <label
                    key={opt.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-stone-200 hover:bg-stone-50 cursor-pointer"
                  >
                    <span className="flex items-center gap-3 text-sm text-stone-800 font-medium">
                      <input
                        type="checkbox"
                        checked={selectedOptionIds.includes(opt.id)}
                        onChange={() => handleToggleOption(opt.id)}
                        className="h-4 w-4 rounded-sm text-amber-800"
                      />
                      {opt.name}
                    </span>
                    <span className="text-sm font-bold text-stone-700">+{formatPrice(opt.price)}</span>
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Права колонка з чеком */}
        <div className="lg:col-span-5 sticky top-24">
          <Card className="border-2 border-stone-200 shadow-lg">
            <CardContent className="p-6">
              <h3 className="text-lg font-bold text-stone-900 mb-4 pb-3 border-b border-stone-100">
                Підсумок сеансу
              </h3>

              <div className="space-y-3 text-sm text-stone-700">
                <div className="flex justify-between">
                  <span className="text-stone-500">Дата:</span>
                  <span className="font-semibold text-stone-900">{selectedDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Тривалість:</span>
                  <span className="font-semibold text-stone-900">{formatDuration(currentDuration)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Час початку:</span>
                  <span className="font-semibold text-amber-900">
                    {selectedSlot ? `${selectedSlot.startTime} – ${selectedSlot.endTime}` : 'Не обрано'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Базовий тариф:</span>
                  <span className="font-medium">{formatPrice(srv.price)}</span>
                </div>
                {extraHoursPrice > 0 && (
                  <div className="flex justify-between text-amber-900">
                    <span>Додатковий час (+{extraHours} год):</span>
                    <span className="font-medium">+{formatPrice(extraHoursPrice)}</span>
                  </div>
                )}
                {optionsPrice > 0 && (
                  <div className="flex justify-between text-amber-900">
                    <span>Наповнення:</span>
                    <span className="font-medium">+{formatPrice(optionsPrice)}</span>
                  </div>
                )}

                <div className="pt-3 border-t border-stone-200 flex items-baseline justify-between">
                  <span className="text-base font-bold text-stone-900">Разом:</span>
                  <span className="text-2xl font-extrabold text-amber-900">{formatPrice(totalPrice)}</span>
                </div>
              </div>

              <div className="mt-6">
                <Button
                  onClick={handleProceed}
                  disabled={!selectedSlot}
                  size="lg"
                  className="w-full justify-center gap-2 bg-amber-800 hover:bg-amber-900 text-white font-bold"
                >
                  <span>Перейти до чекауту</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>

              <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-stone-500">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                <span>Бронювання напряму у комплексу</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function BookServicePage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Завантаження...</div>}>
      <BookServiceContent />
    </Suspense>
  );
}
