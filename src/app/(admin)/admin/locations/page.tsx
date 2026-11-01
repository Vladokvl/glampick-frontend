'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Building2,
  Search,
  ExternalLink,
  Home,
  Flame,
  MapPin,
  ShieldCheck,
  User,
  SlidersHorizontal,
  CalendarRange,
  CalendarCheck2,
  Tags,
} from 'lucide-react';
import { superAdminApi } from '@/lib/api/superAdmin';
import { useHostLocationStore } from '@/stores/hostLocationStore';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export default function AdminLocationsPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const { setActiveLocationId } = useHostLocationStore();

  const { data: locations = [], isLoading } = useQuery({
    queryKey: ['admin-locations'],
    queryFn: () => superAdminApi.getAllLocations(),
  });

  const filteredLocations = locations.filter((l) => {
    const term = search.toLowerCase();
    return (
      l.name.toLowerCase().includes(term) ||
      l.city.toLowerCase().includes(term) ||
      l.address.toLowerCase().includes(term) ||
      (l.owner?.name && l.owner.name.toLowerCase().includes(term)) ||
      (l.owner?.email && l.owner.email.toLowerCase().includes(term))
    );
  });

  const totalCottages = locations.reduce(
    (sum, loc) => sum + (loc._count?.accommodations ?? 2),
    0
  );
  const totalServices = locations.reduce(
    (sum, loc) => sum + (loc._count?.services ?? 2),
    0
  );
  const uniqueCities = new Set(locations.map((l) => l.city)).size;

  const handleManageLocation = (locationId: string, subPath = '') => {
    setActiveLocationId(locationId);
    router.push(`/dashboard${subPath}`);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C09A18] mb-1">
            <Building2 className="w-3.5 h-3.5" />
            <span>Каталог комплексів</span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#1A1A1E] tracking-tight">
            Всі комплекси платформи
          </h1>
          <p className="mt-1 text-xs text-[#1A1A1E]/60 max-w-2xl leading-relaxed">
            Глобальний огляд підключених локацій. Виберіть будь-який комплекс для входу в повнофункціональний режим керування хоста.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="outline"
            className="border-[#1A1A1E]/10 bg-white hover:bg-stone-50 text-[#1A1A1E] text-xs font-semibold rounded-xl"
          >
            <Link href="/dashboard">
              <span>До кабінету хоста</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-[#1A1A1E]/10 shadow-xs">
          <span className="text-[11px] text-[#1A1A1E]/50 font-bold uppercase tracking-wider block">
            Комплексів
          </span>
          <p className="text-2xl font-extrabold text-[#1A1A1E] mt-1 tabular-nums">
            {locations.length}
          </p>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#1A1A1E]/10 shadow-xs">
          <span className="text-[11px] text-[#C09A18] font-bold uppercase tracking-wider block">
            Котеджів всього
          </span>
          <p className="text-2xl font-extrabold text-[#1A1A1E] mt-1 tabular-nums">
            {totalCottages}
          </p>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#1A1A1E]/10 shadow-xs">
          <span className="text-[11px] text-amber-700 font-bold uppercase tracking-wider block">
            Чанів / Саун / Послуг
          </span>
          <p className="text-2xl font-extrabold text-[#1A1A1E] mt-1 tabular-nums">
            {totalServices}
          </p>
        </div>
        <div className="p-4 bg-white rounded-2xl border border-[#1A1A1E]/10 shadow-xs">
          <span className="text-[11px] text-[#1A1A1E]/50 font-bold uppercase tracking-wider block">
            Міст / Регіонів
          </span>
          <p className="text-2xl font-extrabold text-[#1A1A1E] mt-1 tabular-nums">
            {uniqueCities}
          </p>
        </div>
      </div>

      {/* Search Input */}
      <div className="rounded-2xl border border-[#1A1A1E]/10 bg-white p-4 shadow-xs">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#1A1A1E]/40" />
          <Input
            placeholder="Пошук комплексу за назвою, містом чи власником..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-[#ECECEE]/40 border-[#1A1A1E]/10 rounded-xl text-xs text-[#1A1A1E] placeholder:text-[#1A1A1E]/40"
          />
        </div>
      </div>

      {/* Locations List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-16 text-center text-[#1A1A1E]/40 text-xs">
            Завантаження списку комплексів...
          </div>
        ) : filteredLocations.length === 0 ? (
          <div className="col-span-full py-16 text-center text-[#1A1A1E]/40 text-xs">
            Комплексів не знайдено
          </div>
        ) : (
          filteredLocations.map((loc) => {
            const cottageCount = loc._count?.accommodations ?? 0;
            const serviceCount = loc._count?.services ?? 0;
            const bgImage =
              loc.images?.[0] ||
              'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=800';

            return (
              <div
                key={loc.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#1A1A1E]/10 bg-white hover:border-[#C09A18] hover:shadow-lg transition-all duration-300"
              >
                {/* Image Cover */}
                <div className="relative h-44 w-full bg-[#1A1A1E] overflow-hidden">
                  <Image
                    src={bgImage}
                    alt={loc.name}
                    fill
                    unoptimized
                    className="object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-1.5 flex-wrap">
                    {loc.owner && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#1A1A1E]/90 text-white border border-white/20 backdrop-blur-md">
                        <User className="h-3 w-3 text-[#C09A18]" />
                        <span>{loc.owner.name || loc.owner.email}</span>
                      </span>
                    )}

                    <div className="flex items-center gap-1">
                      {loc.allowDeposit && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-700/90 text-white backdrop-blur-xs">
                          Завдаток {loc.depositPercent}%
                        </span>
                      )}
                      {loc.allowManualBooking && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-600/90 text-white backdrop-blur-xs">
                          Ручне
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="text-lg font-extrabold leading-tight drop-shadow-sm truncate">
                      {loc.name}
                    </h3>
                    <div className="flex items-center gap-1 text-[11px] text-stone-200 mt-0.5">
                      <MapPin className="h-3 w-3 shrink-0 text-[#C09A18]" />
                      <span className="truncate">{loc.city}{loc.address ? `, ${loc.address}` : ''}</span>
                    </div>
                  </div>
                </div>

                {/* Content & Metrics */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  {/* Counts */}
                  <div className="grid grid-cols-2 gap-2 text-xs bg-[#ECECEE]/50 rounded-xl p-3 border border-[#1A1A1E]/5">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-white border border-[#1A1A1E]/10 text-[#C09A18]">
                        <Home className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-bold text-[#1A1A1E]/50">Котеджі</div>
                        <div className="font-extrabold text-[#1A1A1E] tabular-nums">{cottageCount} од.</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="p-1.5 rounded-lg bg-white border border-[#1A1A1E]/10 text-amber-600">
                        <Flame className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <div className="text-[10px] uppercase font-bold text-[#1A1A1E]/50">Послуги</div>
                        <div className="font-extrabold text-[#1A1A1E] tabular-nums">{serviceCount} од.</div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Sub-navigation */}
                  <div className="flex items-center gap-1.5 pt-1 text-[11px] text-[#1A1A1E]/70 flex-wrap">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#1A1A1E]/40 mr-1">
                      Швидкий перехід:
                    </span>
                    <button
                      type="button"
                      onClick={() => handleManageLocation(loc.id, '/calendar')}
                      className="px-2 py-0.5 rounded-md bg-[#ECECEE] hover:bg-[#1A1A1E] hover:text-white transition-colors cursor-pointer"
                    >
                      Календар
                    </button>
                    <button
                      type="button"
                      onClick={() => handleManageLocation(loc.id, '/orders')}
                      className="px-2 py-0.5 rounded-md bg-[#ECECEE] hover:bg-[#1A1A1E] hover:text-white transition-colors cursor-pointer"
                    >
                      Замовлення
                    </button>
                    <button
                      type="button"
                      onClick={() => handleManageLocation(loc.id, '/pricing')}
                      className="px-2 py-0.5 rounded-md bg-[#ECECEE] hover:bg-[#1A1A1E] hover:text-white transition-colors cursor-pointer"
                    >
                      Тарифи
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 border-t border-[#1A1A1E]/10 flex items-center gap-2">
                    <Button
                      type="button"
                      onClick={() => handleManageLocation(loc.id)}
                      className="flex-1 h-9 bg-[#1A1A1E] hover:bg-[#2D2A26] text-white hover:text-[#C09A18] font-bold text-xs uppercase tracking-wider rounded-xl gap-1.5 shadow-xs cursor-pointer transition-colors"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5 text-[#C09A18]" />
                      <span>Керувати як хост</span>
                    </Button>

                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="h-9 px-3 border-[#1A1A1E]/10 hover:border-[#C09A18] hover:bg-stone-50 text-[#1A1A1E] rounded-xl text-xs gap-1"
                      title="Відкрити публічну сторінку гостя"
                    >
                      <Link href={`/locations/${loc.id}`} target="_blank">
                        <span>Вітрина</span>
                        <ExternalLink className="h-3 w-3 text-[#1A1A1E]/60" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
