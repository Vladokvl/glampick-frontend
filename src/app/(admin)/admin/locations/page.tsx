'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useQuery } from '@tanstack/react-query';
import {
  Building2,
  Search,
  ExternalLink,
  Home,
  Flame,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { superAdminApi } from '@/lib/api/superAdmin';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export default function AdminLocationsPage() {
  const [search, setSearch] = useState('');

  const { data: locations = [], isLoading } = useQuery({
    queryKey: ['admin-locations'],
    queryFn: () => superAdminApi.getAllLocations(),
  });

  const filteredLocations = locations.filter((l) => {
    const term = search.toLowerCase();
    return (
      l.name.toLowerCase().includes(term) ||
      l.city.toLowerCase().includes(term) ||
      l.address.toLowerCase().includes(term)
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Badge variant="secondary" className="mb-2 bg-indigo-100 text-indigo-900 border border-indigo-200">
          Каталог комплексів
        </Badge>
        <h1 className="text-3xl font-extrabold text-slate-900">Всі локації платформи</h1>
        <p className="mt-1 text-sm text-slate-500">
          Глобальний огляд підключених глемпінгів, котеджних містечок та баз відпочинку
        </p>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-slate-500 font-semibold uppercase">Комплексів</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{locations.length}</p>
        </div>
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-emerald-600 font-semibold uppercase">Котеджів всього</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalCottages}</p>
        </div>
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-indigo-600 font-semibold uppercase">Послуг / Чан / Сауна</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{totalServices}</p>
        </div>
        <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-xs">
          <span className="text-xs text-purple-600 font-semibold uppercase">Міст / Локацій</span>
          <p className="text-2xl font-bold text-slate-900 mt-1">{uniqueCities}</p>
        </div>
      </div>

      {/* Search Input */}
      <Card className="border border-slate-200 shadow-xs">
        <CardContent className="p-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Пошук комплексу за назвою чи містом..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-slate-50 border-slate-200 text-sm"
            />
          </div>
        </CardContent>
      </Card>

      {/* Locations List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full py-12 text-center text-slate-400">
            Завантаження списку локацій...
          </div>
        ) : filteredLocations.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400">
            Локацій не знайдено
          </div>
        ) : (
          filteredLocations.map((loc) => {
            const cottageCount = loc._count?.accommodations ?? 2;
            const serviceCount = loc._count?.services ?? 2;
            const bgImage = loc.images?.[0] || 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=800';

            return (
              <Card key={loc.id} className="overflow-hidden border border-slate-200 shadow-xs flex flex-col">
                <div className="relative h-44 w-full bg-slate-100">
                  <Image
                    src={bgImage}
                    alt={loc.name}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-3 right-3 flex gap-1.5">
                    {loc.allowDeposit && (
                      <Badge className="bg-emerald-600/90 text-white text-[11px] backdrop-blur-xs">
                        Завдаток {loc.depositPercent}%
                      </Badge>
                    )}
                    {loc.allowManualBooking && (
                      <Badge className="bg-amber-600/90 text-white text-[11px] backdrop-blur-xs">
                        Ручне підтвердження
                      </Badge>
                    )}
                  </div>
                </div>

                <CardContent className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 leading-tight">
                      {loc.name}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{loc.city}, {loc.address}</span>
                    </div>

                    <div className="flex items-center gap-4 mt-4 text-xs text-slate-600 pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-1">
                        <Home className="h-3.5 w-3.5 text-indigo-600" />
                        <span className="font-semibold text-slate-900">{cottageCount}</span>
                        <span>котеджі(в)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Flame className="h-3.5 w-3.5 text-amber-600" />
                        <span className="font-semibold text-slate-900">{serviceCount}</span>
                        <span>послуг(и)</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-400 font-mono">
                      ID: {loc.id.substring(0, 10)}...
                    </span>
                    <Button asChild size="sm" variant="outline" className="gap-1 text-xs">
                      <Link href={`/locations/${loc.id}`} target="_blank">
                        <span>Каталог</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
