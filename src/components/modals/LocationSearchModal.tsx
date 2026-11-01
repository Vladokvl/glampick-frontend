'use client';

import React, { useState, useMemo } from 'react';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Location } from '@/lib/types';
import {
  Search,
  Building2,
  MapPin,
  User,
  Home,
  Flame,
  CheckCircle2,
  X,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

interface LocationSearchModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  locations: Location[];
  activeLocationId: string | null;
  onSelectLocation: (locationId: string) => void;
  onOpenCreateNew?: () => void;
  isSuperAdmin?: boolean;
}

export function LocationSearchModal({
  isOpen,
  onOpenChange,
  locations = [],
  activeLocationId,
  onSelectLocation,
  onOpenCreateNew,
  isSuperAdmin = false,
}: LocationSearchModalProps) {
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState<string>('ALL');

  // Unique cities for quick filter pills
  const cities = useMemo(() => {
    const list = Array.from(new Set(locations.map((l) => l.city).filter(Boolean)));
    return list.sort();
  }, [locations]);

  // Filtered locations
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return locations.filter((loc) => {
      const matchCity = selectedCity === 'ALL' || loc.city === selectedCity;
      if (!matchCity) return false;
      if (!q) return true;

      const nameMatch = loc.name.toLowerCase().includes(q);
      const cityMatch = loc.city?.toLowerCase().includes(q);
      const addrMatch = loc.address?.toLowerCase().includes(q);
      const ownerNameMatch = loc.owner?.name?.toLowerCase().includes(q);
      const ownerEmailMatch = loc.owner?.email?.toLowerCase().includes(q);

      return nameMatch || cityMatch || addrMatch || ownerNameMatch || ownerEmailMatch;
    });
  }, [locations, search, selectedCity]);

  const handleSelect = (loc: Location) => {
    onSelectLocation(loc.id);
    onOpenChange(false);
    toast.success(`Перемкнуто на комплекс «${loc.name}»`);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-white text-[#1A1A1E] rounded-3xl border border-[#1A1A1E]/10 p-0 overflow-hidden shadow-2xl flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-5 sm:p-6 pb-4 border-b border-[#1A1A1E]/10 bg-[#ECECEE]/40 shrink-0">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#1A1A1E] text-[#C09A18] shadow-xs">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <DialogTitle className="text-xl font-extrabold text-[#1A1A1E] tracking-tight">
                  Вибір та пошук комплексу
                </DialogTitle>
                <DialogDescription className="text-xs text-[#1A1A1E]/60 mt-0.5">
                  {isSuperAdmin
                    ? 'Оберіть будь-який комплекс платформи для керування в режимі хоста'
                    : 'Оберіть комплекс для перегляду та налаштування'}
                </DialogDescription>
              </div>
            </div>

            {onOpenCreateNew && (
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  onOpenChange(false);
                  onOpenCreateNew();
                }}
                className="h-8 px-3 rounded-xl bg-[#1A1A1E] hover:bg-[#2D2A26] text-white hover:text-[#C09A18] text-xs font-bold gap-1.5 cursor-pointer shadow-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Новий комплекс</span>
              </Button>
            )}
          </div>

          {/* Search Box */}
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#1A1A1E]/40" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Пошук за назвою комплексу, містом, адресою чи власником..."
              className="pl-9.5 pr-8 py-2.5 bg-white border-[#1A1A1E]/15 rounded-xl text-xs font-medium text-[#1A1A1E] shadow-xs placeholder:text-[#1A1A1E]/40 focus-visible:ring-1 focus-visible:ring-[#C09A18]"
              autoFocus
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#1A1A1E]/40 hover:text-[#1A1A1E] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Quick City Filters */}
          {cities.length > 1 && (
            <div className="flex items-center gap-1.5 pt-3 overflow-x-auto no-scrollbar text-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1A1A1E]/40 shrink-0 mr-1">
                Місто:
              </span>
              <button
                type="button"
                onClick={() => setSelectedCity('ALL')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  selectedCity === 'ALL'
                    ? 'bg-[#1A1A1E] text-white shadow-xs'
                    : 'bg-white border border-[#1A1A1E]/10 text-[#1A1A1E]/70 hover:bg-stone-50'
                }`}
              >
                Всі ({locations.length})
              </button>
              {cities.map((city) => {
                const count = locations.filter((l) => l.city === city).length;
                const isSelected = selectedCity === city;
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedCity(city)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                      isSelected
                        ? 'bg-[#C09A18] text-[#1A1A1E] shadow-xs font-extrabold'
                        : 'bg-white border border-[#1A1A1E]/10 text-[#1A1A1E]/70 hover:bg-stone-50'
                    }`}
                  >
                    {city} ({count})
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Location List (Scrollable) */}
        <div className="p-4 sm:p-6 space-y-2.5 overflow-y-auto flex-1 min-h-[260px] max-h-[50vh]">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-[#1A1A1E]/40 space-y-2">
              <Building2 className="h-10 w-10 mx-auto stroke-[1.2] opacity-40" />
              <p className="text-xs font-semibold">Локацій за вашим запитом не знайдено</p>
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="text-xs font-bold text-[#C09A18] hover:underline cursor-pointer"
                >
                  Очистити фільтр пошуку
                </button>
              )}
            </div>
          ) : (
            filtered.map((loc) => {
              const isActive = loc.id === activeLocationId;
              const cottageCount = loc._count?.accommodations ?? 0;
              const serviceCount = loc._count?.services ?? 0;
              const bgImage =
                loc.images?.[0] ||
                'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?q=80&w=800';

              return (
                <div
                  key={loc.id}
                  onClick={() => handleSelect(loc)}
                  className={`group relative p-3 sm:p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3.5 ${
                    isActive
                      ? 'bg-[#C09A18]/10 border-[#C09A18] shadow-sm'
                      : 'bg-white hover:bg-[#ECECEE]/40 border-[#1A1A1E]/10 hover:border-[#C09A18]/60 shadow-xs'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0 flex-1">
                    {/* Thumbnail */}
                    <div className="relative h-13 w-13 rounded-xl overflow-hidden shrink-0 bg-[#1A1A1E]">
                      <Image
                        src={bgImage}
                        alt={loc.name}
                        fill
                        unoptimized
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Details */}
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-extrabold text-[#1A1A1E] group-hover:text-[#C09A18] transition-colors truncate">
                          {loc.name}
                        </h4>
                        {isActive && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#C09A18] text-[#1A1A1E] shrink-0">
                            <CheckCircle2 className="h-3 w-3" />
                            Активний
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-[#1A1A1E]/60 flex items-center gap-1 truncate">
                        <MapPin className="h-3 w-3 shrink-0 text-[#C09A18]" />
                        <span className="truncate">{loc.city}{loc.address ? `, ${loc.address}` : ''}</span>
                      </p>

                      <div className="flex items-center gap-3 text-[10px] text-[#1A1A1E]/50 font-medium pt-0.5">
                        <span className="flex items-center gap-1">
                          <Home className="h-3 w-3 text-[#1A1A1E]/40" />
                          <span>{cottageCount} котеджів</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Flame className="h-3 w-3 text-amber-600" />
                          <span>{serviceCount} послуг</span>
                        </span>

                        {isSuperAdmin && loc.owner && (
                          <>
                            <span>•</span>
                            <span className="flex items-center gap-1 text-[#1A1A1E]/70 font-semibold truncate">
                              <User className="h-3 w-3 text-[#C09A18]" />
                              <span className="truncate">{loc.owner.name || loc.owner.email}</span>
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right Action */}
                  <div className="shrink-0 flex items-center">
                    <Button
                      type="button"
                      size="sm"
                      variant={isActive ? 'default' : 'outline'}
                      className={`h-8 px-3 rounded-xl text-xs font-bold gap-1 cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[#1A1A1E] text-white hover:bg-[#2D2A26]'
                          : 'border-[#1A1A1E]/15 hover:border-[#C09A18] hover:text-[#C09A18] text-[#1A1A1E]'
                      }`}
                    >
                      <span>{isActive ? 'Вибрано' : 'Обрати'}</span>
                      {!isActive && <ArrowRight className="h-3 w-3" />}
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 px-6 border-t border-[#1A1A1E]/10 bg-[#ECECEE]/40 flex items-center justify-between text-xs text-[#1A1A1E]/60 shrink-0">
          <span>Всього комплексів: <strong className="text-[#1A1A1E]">{locations.length}</strong></span>
          <span className="text-[11px] text-[#1A1A1E]/40">Натисніть на картку для миттєвого перемикання</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}
