'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Plus, Minus, Info } from 'lucide-react';
import { toast } from 'sonner';
import { catalogApi } from '@/lib/api/catalog';
import { pricingApi } from '@/lib/api/pricing';
import { MonthCalendarPicker } from '@/components/booking/MonthCalendarPicker';
import { AddonsList } from '@/components/booking/AddonsList';
import { PricingSummaryCard } from '@/components/booking/PricingSummaryCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatPrice } from '@/lib/utils';
import { useBookingStore, SelectedAddon } from '@/stores/bookingStore';
import { Accommodation, AddonService, PricingCalculationResponse } from '@/lib/types';
import { useLocationSocket } from '@/hooks/useLocationSocket';
import { DEMO_ACC, DEMO_ADDONS } from '@/lib/mocks/demoData';
import { parseISO, format, addDays, isBefore } from 'date-fns';

function BookCottageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const accommodationId = params.id as string;
  const locationIdFromQuery = searchParams.get('locationId');

  const {
    location: storeLocation,
    setLocation,
    setAccommodation,
    setDates,
    setGuestsCount,
    setPricing,
  } = useBookingStore();

  const [checkInDate, setCheckIn] = useState<string | null>(null);
  const [checkOutDate, setCheckOut] = useState<string | null>(null);
  const [guests, setGuests] = useState<number>(2);
  const [selectedAddons, setSelectedAddons] = useState<SelectedAddon[]>([]);

  const { data: accommodation, isLoading: isAccLoading, isError: isAccError } = useQuery({
    queryKey: ['accommodation', accommodationId],
    queryFn: async () => {
      if (accommodationId.startsWith('demo-')) {
        return DEMO_ACC;
      }
      return catalogApi.getAccommodation(accommodationId);
    },
  });

  const acc = accommodation;

  useLocationSocket({ locationId: acc?.locationId || locationIdFromQuery || storeLocation?.id });

  const { data: location } = useQuery({
    queryKey: ['location', acc?.locationId],
    queryFn: async () => {
      try {
        return await catalogApi.getLocation(acc!.locationId);
      } catch {
        return storeLocation;
      }
    },
    enabled: !!acc?.locationId,
  });

  const { data: addons } = useQuery({
    queryKey: ['addons', accommodationId],
    queryFn: async () => {
      try {
        const res = await catalogApi.getAddons(accommodationId);
        return res && res.length > 0 ? res : [];
      } catch {
        return [];
      }
    },
  });

  const addonList = addons || [];

  const { data: pricingData } = useQuery({
    queryKey: ['pricing', accommodationId, checkInDate, checkOutDate, guests],
    queryFn: async (): Promise<PricingCalculationResponse | null> => {
      if (!checkInDate || !checkOutDate) return null;
      try {
        return await pricingApi.calculateAccommodation({
          accommodationId,
          checkInDate,
          checkOutDate,
          guestsCount: guests,
        });
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Не вдалося розрахувати вартість для обраних дат';
        toast.error(msg);
        return null;
      }
    },
    enabled: !!checkInDate && !!checkOutDate && !!acc,
  });

  const stayDates = React.useMemo(() => {
    if (!checkInDate || !checkOutDate) return [];
    try {
      const start = parseISO(checkInDate);
      const end = parseISO(checkOutDate);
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
  }, [checkInDate, checkOutDate]);

  const addonsTotal = selectedAddons.reduce((sum, item) => {
    const daysCount = item.selectedDates?.length || 1;
    let singleDayPrice = item.addon.price;
    let optionsPrice = 0;
    if (item.selectedOptionIds?.length) {
      item.addon.options.forEach((opt) => {
        if (item.selectedOptionIds.includes(opt.id)) optionsPrice += opt.price;
      });
    }
    return sum + (singleDayPrice * daysCount) + optionsPrice;
  }, 0);

  const finalOrderTotal = (pricingData?.finalPrice || 0) + addonsTotal;
  const depositPercent = location?.depositPercent || 30;
  const finalDepositAmount = Math.round((finalOrderTotal * depositPercent) / 100);

  useEffect(() => {
    if (stayDates.length === 0) return;
    setSelectedAddons((prev) =>
      prev.map((item) => {
        const validDates = (item.selectedDates || []).filter((d) => stayDates.includes(d));
        return {
          ...item,
          selectedDates: validDates.length > 0 ? validDates : [stayDates[0]],
        };
      })
    );
  }, [stayDates]);

  const handleToggleAddon = (addon: AddonService) => {
    setSelectedAddons((prev) => {
      const exists = prev.some((a) => a.addon.serviceId === addon.serviceId);
      if (exists) {
        return prev.filter((a) => a.addon.serviceId !== addon.serviceId);
      }
      const initialDates = stayDates.length > 0 ? [stayDates[0]] : [];
      return [
        ...prev,
        {
          addon,
          selectedOptionIds: [],
          selectedDates: initialDates,
          readyTime: addon.defaultReadyTime || '18:00',
        },
      ];
    });
  };

  const handleToggleDate = (serviceId: string, date: string) => {
    setSelectedAddons((prev) =>
      prev.map((item) => {
        if (item.addon.serviceId !== serviceId) return item;
        const currentDates = item.selectedDates ?? (stayDates.length > 0 ? [stayDates[0]] : []);
        const exists = currentDates.includes(date);
        if (exists && currentDates.length === 1) {
          toast.info('Потрібно залишити щонайменше 1 день для обраної послуги');
          return item;
        }
        const updatedDates = exists
          ? currentDates.filter((d) => d !== date)
          : [...currentDates, date].sort();
        return { ...item, selectedDates: updatedDates };
      })
    );
  };

  const handleChangeReadyTime = (serviceId: string, readyTime: string) => {
    setSelectedAddons((prev) =>
      prev.map((item) => {
        if (item.addon.serviceId !== serviceId) return item;
        return { ...item, readyTime };
      })
    );
  };

  const handleToggleOption = (addonServiceId: string, optionId: string) => {
    setSelectedAddons((prev) =>
      prev.map((item) => {
        if (item.addon.serviceId !== addonServiceId) return item;
        const hasOption = item.selectedOptionIds.includes(optionId);
        const newOptions = hasOption
          ? item.selectedOptionIds.filter((id) => id !== optionId)
          : [...item.selectedOptionIds, optionId];
        return { ...item, selectedOptionIds: newOptions };
      })
    );
  };

  const handleProceedToCheckout = () => {
    if (!checkInDate || !checkOutDate) {
      toast.error('Будь ласка, оберіть дати заїзду та виїзду у календарі.');
      return;
    }

    if (location) setLocation(location);
    if (acc) setAccommodation(acc);
    setDates(checkInDate, checkOutDate);
    setGuestsCount(guests);

    if (pricingData) {
      setPricing({
        ...pricingData,
        finalPrice: finalOrderTotal,
        depositAmount: finalDepositAmount,
      });
    }

    useBookingStore.setState({ selectedAddons });
    router.push('/checkout');
  };

  if (isAccLoading) {
    return (
      <div className="min-h-screen bg-[#F6F4EF] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-300 border-t-[#C09A18]" />
          <p className="text-stone-500 text-sm font-medium">Завантаження інформації про котедж...</p>
        </div>
      </div>
    );
  }

  const fallbackBackUrl = acc?.locationId
    ? `/locations/${acc.locationId}`
    : locationIdFromQuery
    ? `/locations/${locationIdFromQuery}`
    : '/';

  if (isAccError || !acc) {
    return (
      <div className="min-h-screen bg-[#F6F4EF] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl p-8 text-center border border-[#1A1A1E]/10 shadow-sm">
          <h2 className="text-xl font-bold text-[#1A1A1E] mb-2">Котедж не знайдено</h2>
          <p className="text-sm text-stone-600 mb-6">
            Можливо, це посилання застаріло або об’єкт було знято з публікації.
          </p>
          <Button onClick={() => router.push(fallbackBackUrl)} variant="ochre" className="rounded-xl">
            Повернутися до комплексу
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#1A1A1E]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push(fallbackBackUrl)}
            className="gap-2 text-[#1A1A1E]/70 hover:text-[#1A1A1E] hover:bg-white/60 rounded-xl"
          >
            <ArrowLeft className="h-4 w-4 text-[#C09A18]" />
            <span>Назад до комплексу</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-8">
            <div className="rounded-2xl border border-[#1A1A1E]/10 bg-white p-6 shadow-sm flex flex-col sm:flex-row gap-5 items-start">
              {acc.images?.[0] && (
                <div className="w-full sm:w-36 h-28 rounded-xl overflow-hidden shrink-0 border border-[#1A1A1E]/10 bg-stone-100">
                  <img
                    src={acc.images[0]}
                    alt={acc.name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).setAttribute('src', '/hero-frames-seedance/frame_0060.webp');
                    }}
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <span className="inline-block px-2.5 py-0.5 rounded-lg text-xs font-bold bg-[#C09A18]/15 text-[#8F7210] mb-1.5">
                  Бронювання проживання
                </span>
                <h1 className="text-xl font-bold text-[#1A1A1E] sm:text-2xl">{acc.name}</h1>
                {acc.description && (
                  <p className="text-xs text-[#1A1A1E]/70 line-clamp-2 mt-1 leading-relaxed">
                    {acc.description}
                  </p>
                )}
                <p className="mt-2 text-xs text-stone-500 font-medium">
                  Заїзд: з {acc.checkInTime} • Виїзд: до {acc.checkOutTime}
                </p>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#1A1A1E] text-xs font-bold text-[#C09A18]">
                1
              </span>
              <h2 className="text-lg font-bold text-stone-900">Оберіть дати відпочинку</h2>
            </div>
            <MonthCalendarPicker
              accommodationId={accommodationId}
              checkInDate={checkInDate}
              checkOutDate={checkOutDate}
              onSelectDates={(inDate, outDate) => {
                setCheckIn(inDate);
                setCheckOut(outDate);
              }}
              minNights={acc.minNights}
            />
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-800 text-xs font-bold text-white">
                  2
                </span>
                <div>
                  <h2 className="text-lg font-bold text-stone-900">Кількість гостей</h2>
                  <p className="text-xs text-stone-500">
                    У вартість входить {acc.capacityIncluded} гостей. Максимум {acc.capacityMax}.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={guests <= 1}
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center text-lg font-bold text-stone-900">{guests}</span>
                <button
                  type="button"
                  disabled={guests >= acc.capacityMax}
                  onClick={() => setGuests((g) => Math.min(acc.capacityMax, g + 1))}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {guests > acc.capacityIncluded && (
              <div className="mt-4 rounded-xl bg-amber-50 p-3 text-xs text-amber-900 flex items-center gap-2">
                <Info className="h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  За кожного додаткового гостя діє доплата{' '}
                  <strong>+{formatPrice(acc.extraGuestFee || 600)} / добу</strong>.
                </span>
              </div>
            )}
          </div>

          <AddonsList
            addons={addonList}
            selectedAddons={selectedAddons}
            stayDates={stayDates}
            onToggleAddon={handleToggleAddon}
            onToggleOption={handleToggleOption}
            onToggleDate={handleToggleDate}
            onChangeReadyTime={handleChangeReadyTime}
          />
        </div>

        <div className="lg:col-span-5 sticky top-24">
          <PricingSummaryCard
            acc={acc}
            location={location}
            checkInDate={checkInDate}
            checkOutDate={checkOutDate}
            pricingData={pricingData || null}
            selectedAddons={selectedAddons}
            addonsTotal={addonsTotal}
            finalOrderTotal={finalOrderTotal}
            depositPercent={depositPercent}
            finalDepositAmount={finalDepositAmount}
            onProceed={handleProceedToCheckout}
          />
        </div>
      </div>
    </div>
  </div>
);
}

export default function BookCottagePage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Завантаження...</div>}>
      <BookCottageContent />
    </Suspense>
  );
}
