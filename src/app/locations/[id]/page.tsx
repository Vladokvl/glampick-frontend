'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { MapPinOff, Phone, MapPin, Clock, ShieldCheck, Info, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { catalogApi } from '@/lib/api/catalog';
import { Button } from '@/components/ui/button';
import { useLocationSocket } from '@/hooks/useLocationSocket';
import { LocationShowcaseHeader } from '@/components/catalog/LocationShowcaseHeader';
import { LocationHeader } from '@/components/catalog/LocationHeader';
import { AccommodationsSection } from '@/components/catalog/AccommodationsSection';
import { ServicesSection } from '@/components/catalog/ServicesSection';

export default function LocationDetailsPage() {
  const params = useParams();
  const locationId = params.id as string;
  const router = useRouter();

  useLocationSocket({ locationId });

  const { data: location, isLoading: isLocLoading } = useQuery({
    queryKey: ['location', locationId],
    queryFn: async () => {
      if (!locationId) return null;
      try {
        return await catalogApi.getLocation(locationId);
      } catch {
        return null;
      }
    },
    enabled: !!locationId,
  });

  const { data: accommodations = [] } = useQuery({
    queryKey: ['accommodations', locationId],
    queryFn: async () => {
      if (!locationId) return [];
      try {
        const res = await catalogApi.getAccommodations(locationId);
        return Array.isArray(res) ? res : [];
      } catch {
        return [];
      }
    },
    enabled: !!locationId,
  });

  const { data: services = [] } = useQuery({
    queryKey: ['services', locationId],
    queryFn: async () => {
      if (!locationId) return [];
      try {
        const res = await catalogApi.getServices(locationId);
        return Array.isArray(res) ? res : [];
      } catch {
        return [];
      }
    },
    enabled: !!locationId,
  });

  if (isLocLoading) {
    return (
      <div className="min-h-screen bg-[#ECECEE] flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 rounded-2xl bg-white border border-[#1A1A1E]/10 shadow-sm flex items-center justify-center animate-pulse mb-4">
          <div className="w-6 h-6 border-2 border-[#C09A18] border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-sm font-semibold text-[#1A1A1E]/60">Завантаження сторінки комплексу...</p>
      </div>
    );
  }

  if (!location) {
    return (
      <div className="min-h-screen bg-[#ECECEE] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#1A1A1E]/10 p-8 text-center shadow-lg">
          <div className="w-16 h-16 rounded-2xl bg-[#ECECEE] flex items-center justify-center mx-auto mb-4 text-[#1A1A1E]/40">
            <MapPinOff size={28} />
          </div>
          <h1 className="text-2xl font-extrabold text-[#1A1A1E]">Локацію не знайдено</h1>
          <p className="text-xs text-[#1A1A1E]/60 mt-2 mb-6 leading-relaxed">
            Можливо, посилання застаріло або сторінку комплексу тимчасово приховано власником.
          </p>
          <Button
            type="button"
            onClick={() => window.location.reload()}
            className="w-full bg-[#1A1A1E] text-white hover:bg-[#2D2A26] rounded-xl text-xs font-bold cursor-pointer"
          >
            Спробувати ще раз
          </Button>
        </div>
      </div>
    );
  }

  const checkInTime = accommodations[0]?.checkInTime || '14:00';
  const checkOutTime = accommodations[0]?.checkOutTime || '11:00';

  return (
    <div className="min-h-screen bg-[#ECECEE] text-[#1A1A1E] flex flex-col selection:bg-[#C09A18] selection:text-[#1A1A1E]">
      {/* 1. Dedicated Location Header (White-label) */}
      <LocationShowcaseHeader
        location={location}
        accommodationsCount={accommodations.length}
        servicesCount={services.length}
      />

      {/* 2. Main Location Content */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
        {/* Gallery & Location Header */}
        <LocationHeader
          location={location}
          accommodationsCount={accommodations.length}
          servicesCount={services.length}
        />

        {/* Empty State if owner hasn't added accommodations or services yet */}
        {accommodations.length === 0 && services.length === 0 && (
          <section className="rounded-3xl border border-[#1A1A1E]/10 bg-white p-8 sm:p-12 text-center shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-[#C09A18]/15 text-[#C09A18] flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#1A1A1E]">
              Каталог об&apos;єктів оновлюється
            </h2>
            <p className="text-xs sm:text-sm text-[#1A1A1E]/60 max-w-md mx-auto mt-2 leading-relaxed">
              Адміністрація комплексу наразі додає будиночки та СПА-послуги для онлайн-бронювання.
              {location.phone ? ' Ви можете уточнити вільні дати напряму за телефоном:' : ''}
            </p>
            {location.phone && (
              <div className="mt-5">
                <Button
                  asChild
                  className="bg-[#1A1A1E] hover:bg-[#2D2A26] text-white font-bold text-xs rounded-xl px-6 gap-2"
                >
                  <a href={`tel:${location.phone}`}>
                    <Phone className="w-3.5 h-3.5 text-[#C09A18]" />
                    <span className="tabular-nums">{location.phone}</span>
                  </a>
                </Button>
              </div>
            )}
          </section>
        )}

        {/* Accommodations */}
        {accommodations.length > 0 && (
          <AccommodationsSection
            accommodations={accommodations}
            locationId={location.id}
          />
        )}

        {/* Services & SPA */}
        {services.length > 0 && (
          <ServicesSection
            services={services}
            locationId={location.id}
          />
        )}

        {/* Location Rules & Contacts Section */}
        <section id="rules" className="mt-16 scroll-mt-24">
          <div className="overflow-hidden rounded-3xl border border-[#1A1A1E]/10 bg-white p-6 sm:p-8 lg:p-10 shadow-sm space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#1A1A1E]/10">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C09A18] mb-1">
                  <Info className="w-3.5 h-3.5" />
                  <span>Важлива інформація</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1A1A1E]">
                  Правила відпочинку та контакти
                </h2>
              </div>
              <p className="text-xs text-[#1A1A1E]/60">
                Будь ласка, ознайомтеся перед підтвердженням замовлення
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Card 1: Operating hours */}
              <div className="p-5 rounded-2xl bg-[#ECECEE]/50 border border-[#1A1A1E]/5 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1A1A1E]">
                  <Clock className="w-4 h-4 text-[#C09A18]" />
                  <span>Розклад та графік</span>
                </div>
                <ul className="text-xs text-[#1A1A1E]/70 space-y-1.5 leading-relaxed">
                  <li>• Години роботи: <strong>{location.workStartHour ?? 10}:00 – {location.workEndHour ?? 22}:00</strong></li>
                  <li>• Стандартний заїзд у будиночки: <strong>{checkInTime}</strong></li>
                  <li>• Виїзд до: <strong>{checkOutTime}</strong></li>
                  <li>• Режим тиші на території: <strong>22:00 – 08:00</strong></li>
                </ul>
              </div>

              {/* Card 2: Payment conditions */}
              <div className="p-5 rounded-2xl bg-[#ECECEE]/50 border border-[#1A1A1E]/5 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1A1A1E]">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>Оплата та бронь</span>
                </div>
                <ul className="text-xs text-[#1A1A1E]/70 space-y-1.5 leading-relaxed">
                  {location.allowDeposit ? (
                    <li>• Для фіксації дати сплачується завдаток <strong>{location.depositPercent}%</strong> онлайн.</li>
                  ) : (
                    <li>• Оплата замовлення здійснюється онлайн або за погодженням з адміністратором.</li>
                  )}
                  <li>• Миттєве блокування слоту без ризику подвійної броні.</li>
                  <li>• Залишок суми розраховується при заселенні згідно з правилами локації.</li>
                </ul>
              </div>

              {/* Card 3: Direct contact */}
              <div className="p-5 rounded-2xl bg-[#ECECEE]/50 border border-[#1A1A1E]/5 space-y-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1A1A1E]">
                  <MapPin className="w-4 h-4 text-[#C09A18]" />
                  <span>Локація та зв&apos;язок</span>
                </div>
                <div className="text-xs text-[#1A1A1E]/70 space-y-2 leading-relaxed">
                  {([location.address, location.city].filter(Boolean).length > 0) && (
                    <p>
                      <strong>Адреса:</strong> {[location.address, location.city].filter(Boolean).join(', ')}
                    </p>
                  )}
                  {location.phone && (
                    <p className="flex items-center gap-1.5 pt-1">
                      <Phone className="w-3.5 h-3.5 text-[#C09A18]" />
                      <a
                        href={`tel:${location.phone}`}
                        className="font-bold text-[#1A1A1E] hover:text-[#C09A18] underline tabular-nums"
                      >
                        {location.phone}
                      </a>
                    </p>
                  )}
                  <p className="text-[11px] text-[#1A1A1E]/50 pt-1">
                    Після бронювання вам надійде електронний квиток з точними GPS-координатами.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 3. Dedicated White-label Location Footer */}
      <footer className="border-t border-[#1A1A1E]/10 bg-white py-8 mt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#1A1A1E]/60">
          <div>
            <p className="font-semibold text-[#1A1A1E]">
              © {new Date().getFullYear()} {location.name}
            </p>
            <p className="text-[11px] text-[#1A1A1E]/40 mt-0.5">
              Всі права захищено. Пряме бронювання відпочинку.
            </p>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-[#1A1A1E]/40">
            <span>Система онлайн-бронювання комплексу</span>
            <span>•</span>
            <Link
              href="/"
              className="text-[#1A1A1E]/60 hover:text-[#C09A18] transition-colors font-medium underline underline-offset-2"
            >
              GlamPick Engine
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
