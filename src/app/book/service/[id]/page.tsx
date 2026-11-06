'use client';

import React, { useState, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Clock,
  ArrowRight,
  ArrowLeft,
  Flame,
  ShieldCheck,
  Users,
  CheckCircle2,
} from 'lucide-react';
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

  const srv = service;
  const baseDuration = srv?.durationMinutes || 120;
  const currentDuration = durationMinutes ?? baseDuration;

  const targetLocationId = srv?.locationId || locationIdFromQuery;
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
    enabled: !!srv,
  });

  if (isSrvLoading) {
    return (
      <div className="min-h-screen bg-[#F6F4EF] flex items-center justify-center p-4">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#161618] border-t-transparent mx-auto mb-3" />
          <p className="text-[#161618]/60 text-sm font-medium">Завантаження послуги...</p>
        </div>
      </div>
    );
  }

  if (isSrvError || !srv) {
    return (
      <div className="min-h-screen bg-[#F6F4EF] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 text-center border border-[#161618]/10 shadow-sm">
          <h2 className="text-xl font-bold text-[#161618] mb-2">Послугу не знайдено</h2>
          <p className="text-sm text-[#161618]/60 mb-6">
            Можливо, це посилання застаріло або послугу було вимкнено адміністрацією.
          </p>
          <Button
            onClick={() => {
              if (targetLocationId) {
                router.push(`/locations/${targetLocationId}`);
              } else {
                router.push('/');
              }
            }}
            className="bg-[#161618] text-white hover:bg-black"
          >
            Повернутися назад
          </Button>
        </div>
      </div>
    );
  }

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
    .reduce((sum, opt) => sum + Number(opt.price || 0), 0);

  const totalPrice = Number(srv.price || 0) + extraHoursPrice + optionsPrice;

  // Варіанти тривалості сеансу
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
      toast.error('Будь ласка, оберіть вільний час сеансу.');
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
            price: Number(srv.price) + extraHoursPrice,
            isFreeWithStay: false,
            isUnlimitedTime: false,
            baseDurationMinutes: currentDuration,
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
        basePriceTotal: Number(srv.price) + extraHoursPrice,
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

  const heroImage = srv.images && srv.images.length > 0 ? srv.images[0] : null;

  return (
    <div className="min-h-screen bg-[#F6F4EF] py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (targetLocationId) {
                router.push(`/locations/${targetLocationId}`);
              } else {
                router.back();
              }
            }}
            className="gap-2 text-[#161618]/70 hover:text-[#161618] hover:bg-black/5 cursor-pointer font-medium"
          >
            <ArrowLeft className="h-4 w-4" />
            {locationData?.name ? `Назад до ${locationData.name}` : 'Назад до комплексу'}
          </Button>

          {locationData && (
            <span className="text-xs text-[#161618]/50 hidden sm:inline-block">
              {locationData.address}, {locationData.city}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-6">
            {/* Головна картка послуги */}
            <div className="rounded-2xl border border-[#161618]/10 bg-white overflow-hidden shadow-sm">
              {heroImage && (
                <div className="relative h-56 sm:h-72 w-full overflow-hidden bg-stone-100">
                  <img
                    src={heroImage}
                    alt={srv.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <Badge className="bg-[#C09A18] text-white border-0 mb-1.5 font-semibold text-xs">
                      {srv.category === 'HOT_TUB'
                        ? '🔥 Гарячий чан на дровах'
                        : srv.category === 'SAUNA'
                        ? '🧖 Баня / Сауна'
                        : '🌿 Оздоровча послуга'}
                    </Badge>
                    <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                      {srv.name}
                    </h1>
                  </div>
                </div>
              )}

              <div className="p-6">
                {!heroImage && (
                  <>
                    <Badge className="bg-[#C09A18] text-white border-0 mb-2 font-semibold text-xs">
                      {srv.category === 'HOT_TUB'
                        ? '🔥 Гарячий чан на дровах'
                        : srv.category === 'SAUNA'
                        ? '🧖 Баня / Сауна'
                        : '🌿 Оздоровча послуга'}
                    </Badge>
                    <h1 className="text-2xl font-bold text-[#161618] tracking-tight">{srv.name}</h1>
                  </>
                )}

                {srv.description && (
                  <p className="mt-3 text-sm text-[#161618]/70 leading-relaxed">
                    {srv.description}
                  </p>
                )}

                <div className="mt-4 pt-4 border-t border-[#161618]/10 flex flex-wrap items-center gap-4 text-xs text-[#161618]/70">
                  <div className="flex items-center gap-1.5 font-medium">
                    <Clock className="h-4 w-4 text-[#C09A18]" />
                    <span>Базовий сеанс: {formatDuration(baseDuration)}</span>
                  </div>
                  {srv.capacityMax && (
                    <div className="flex items-center gap-1.5 font-medium">
                      <Users className="h-4 w-4 text-[#C09A18]" />
                      <span>До {srv.capacityMax} гостей</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 1. Календар вибору дня */}
            <div className="rounded-2xl border border-[#161618]/10 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#161618] text-xs font-bold text-white">
                  1
                </span>
                <h2 className="text-base font-bold text-[#161618]">Оберіть дату сеансу</h2>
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

            {/* 2. Тривалість сеансу (якщо є доплата за екстра-години) */}
            {durationOptions.length > 1 && (
              <div className="rounded-2xl border border-[#161618]/10 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2.5 mb-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#161618] text-xs font-bold text-white">
                    2
                  </span>
                  <div>
                    <h2 className="text-base font-bold text-[#161618]">Тривалість сеансу</h2>
                    <p className="text-xs text-[#161618]/60">
                      Базовий час — {formatDuration(baseDuration)}. Ви можете подовжити відпочинок.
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
                            ? 'border-[#161618] bg-[#161618] text-white shadow-sm'
                            : 'border-[#161618]/15 bg-white hover:border-[#161618]/40 text-[#161618]'
                        }`}
                      >
                        <div className="font-bold text-sm">{opt.label}</div>
                        <div className={`text-xs mt-1 ${isSelected ? 'text-white/80' : 'text-[#161618]/60'}`}>
                          {opt.extraPrice > 0 ? `+${formatPrice(opt.extraPrice)}` : 'Входить у вартість'}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Вільні слоти часу */}
            <div className="rounded-2xl border border-[#161618]/10 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#161618] text-xs font-bold text-white">
                  {durationOptions.length > 1 ? 3 : 2}
                </span>
                <div>
                  <h2 className="text-base font-bold text-[#161618]">
                    Доступний час початку ({formatDuration(currentDuration)})
                  </h2>
                  <p className="text-xs text-[#161618]/60">
                    Оберіть зручний час для розпалу та підготовки
                  </p>
                </div>
              </div>

              {isSlotsLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="h-16 rounded-xl bg-black/5 animate-pulse" />
                  ))}
                </div>
              ) : visibleSlots.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#161618]/20 p-6 text-center">
                  <Clock className="h-7 w-7 text-[#161618]/30 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-[#161618]">
                    На дату {selectedDate} немає доступних слотів для {formatDuration(currentDuration)}
                  </p>
                  <p className="text-xs text-[#161618]/50 mt-1">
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
                            ? 'border-[#161618]/10 bg-stone-100 text-[#161618]/30 cursor-not-allowed'
                            : isSelected
                            ? 'border-[#161618] bg-[#161618] text-white font-bold shadow-md'
                            : 'border-[#161618]/15 bg-stone-50/50 hover:border-[#161618]/40 hover:bg-stone-100/60 text-[#161618] cursor-pointer'
                        }`}
                      >
                        <div className="text-sm font-bold">{slot.startTime} – {slot.endTime}</div>
                        <span className={`text-[11px] ${isSelected ? 'text-[#C09A18]' : 'text-[#161618]/50'}`}>
                          {slot.isAvailable ? 'Вільний слот' : 'Зайнято'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 4. Додаткові опції */}
            {srv.options && srv.options.length > 0 && (
              <div className="rounded-2xl border border-[#161618]/10 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2.5 mb-3">
                  <Flame className="h-5 w-5 text-[#C09A18]" />
                  <h2 className="text-base font-bold text-[#161618]">
                    Додаткові наповнення та опції
                  </h2>
                </div>
                <div className="space-y-2.5">
                  {srv.options.map((opt) => {
                    const isChecked = selectedOptionIds.includes(opt.id);
                    return (
                      <label
                        key={opt.id}
                        className={`flex items-center justify-between p-3.5 rounded-xl border transition-all cursor-pointer ${
                          isChecked
                            ? 'border-[#161618] bg-[#161618]/5'
                            : 'border-[#161618]/10 hover:bg-[#161618]/2'
                        }`}
                      >
                        <span className="flex items-center gap-3 text-sm text-[#161618] font-medium">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleOption(opt.id)}
                            className="h-4 w-4 rounded border-[#161618]/30 text-[#161618] focus:ring-[#161618] cursor-pointer"
                          />
                          {opt.name}
                        </span>
                        <span className="text-sm font-bold text-[#161618]">
                          +{formatPrice(opt.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Права колонка з розрахунком */}
          <div className="lg:col-span-5 sticky top-24">
            <Card className="border border-[#161618]/15 bg-white shadow-xl rounded-2xl overflow-hidden">
              <CardContent className="p-6">
                <h3 className="text-lg font-bold text-[#161618] mb-4 pb-3 border-b border-[#161618]/10">
                  Підсумок сеансу
                </h3>

                <div className="space-y-3 text-sm text-[#161618]">
                  <div className="flex justify-between">
                    <span className="text-[#161618]/60">Дата сеансу:</span>
                    <span className="font-semibold text-[#161618]">{selectedDate}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#161618]/60">Тривалість:</span>
                    <span className="font-semibold text-[#161618]">{formatDuration(currentDuration)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#161618]/60">Час початку:</span>
                    <span className="font-bold text-[#C09A18]">
                      {selectedSlot ? `${selectedSlot.startTime} – ${selectedSlot.endTime}` : 'Не обрано'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#161618]/60">Базовий тариф:</span>
                    <span className="font-medium">{formatPrice(srv.price)}</span>
                  </div>
                  {extraHoursPrice > 0 && (
                    <div className="flex justify-between text-[#161618]">
                      <span className="text-[#161618]/70">Додатковий час (+{extraHours} год):</span>
                      <span className="font-medium">+{formatPrice(extraHoursPrice)}</span>
                    </div>
                  )}
                  {optionsPrice > 0 && (
                    <div className="flex justify-between text-[#161618]">
                      <span className="text-[#161618]/70">Додаткові опції:</span>
                      <span className="font-medium">+{formatPrice(optionsPrice)}</span>
                    </div>
                  )}

                  <div className="pt-4 border-t border-[#161618]/10 flex items-baseline justify-between">
                    <span className="text-base font-bold text-[#161618]">Разом:</span>
                    <span className="text-2xl font-extrabold text-[#161618]">{formatPrice(totalPrice)}</span>
                  </div>
                </div>

                <div className="mt-6">
                  <Button
                    onClick={handleProceed}
                    disabled={!selectedSlot}
                    size="lg"
                    className="w-full justify-center gap-2 bg-[#161618] hover:bg-black text-white font-bold h-12 rounded-xl cursor-pointer shadow-md disabled:opacity-50"
                  >
                    <span>Перейти до чекауту</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>

                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#161618]/60">
                  <ShieldCheck className="h-4 w-4 text-emerald-700" />
                  <span>Бронювання напряму у комплексу</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookServicePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#F6F4EF]">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#161618] border-t-transparent" />
        </div>
      }
    >
      <BookServiceContent />
    </Suspense>
  );
}
