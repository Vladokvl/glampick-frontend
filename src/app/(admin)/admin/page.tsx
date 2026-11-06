'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Users,
  Building2,
  Receipt,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
  SlidersHorizontal,
  Home,
  Flame,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { superAdminApi } from '@/lib/api/superAdmin';
import { useHostLocationStore } from '@/stores/hostLocationStore';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatPrice } from '@/lib/utils';

export default function SuperAdminDashboardPage() {
  const router = useRouter();
  const { setActiveLocationId } = useHostLocationStore();

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => superAdminApi.getUsers(),
  });

  const { data: locations = [] } = useQuery({
    queryKey: ['admin-locations'],
    queryFn: () => superAdminApi.getAllLocations(),
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['admin-invoices'],
    queryFn: () => superAdminApi.getAllInvoices(),
  });

  const totalUsers = users.length;
  const totalLocations = locations.length;
  const totalInvoices = invoices.length;

  const standardCount = users.filter((u) => u.subscriptionTier === 'STANDARD').length;
  const extendedCount = users.filter((u) => u.subscriptionTier === 'EXTENDED').length;
  const freeCount = users.filter((u) => u.subscriptionTier === 'FREE' || !u.subscriptionTier).length;
  const platformMRR = standardCount * 800 + extendedCount * 2000;

  const handleManageLocation = (locationId: string) => {
    setActiveLocationId(locationId);
    router.push('/dashboard');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C09A18] mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Головна панель керування</span>
          </div>
          <h1 className="text-3xl font-extrabold text-[#1A1A1E] tracking-tight">
            Огляд платформи GlamPick
          </h1>
          <p className="mt-1 text-xs text-[#1A1A1E]/60 max-w-2xl leading-relaxed">
            Глобальні показники SaaS-платформи: активні підписки, хости, комплекси та швидкий доступ до керування будь-якою локацією.
          </p>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="p-5 rounded-2xl bg-white border border-[#1A1A1E]/10 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#1A1A1E]/50 uppercase tracking-wider">
              Користувачі
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ECECEE] text-[#1A1A1E]">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-extrabold text-[#1A1A1E] tabular-nums">{totalUsers}</span>
            <p className="mt-1 text-xs text-[#1A1A1E]/60">Хости та адміністратори</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#1A1A1E]/10 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#C09A18] uppercase tracking-wider">
              Комплекси відпочинку
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C09A18]/15 text-[#C09A18]">
              <Building2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-extrabold text-[#1A1A1E] tabular-nums">{totalLocations}</span>
            <p className="mt-1 text-xs text-[#1A1A1E]/60">Підключено до системи</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#1A1A1E]/10 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
              SaaS MRR
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-extrabold text-[#1A1A1E] font-mono tabular-nums">
              {formatPrice(platformMRR)}
            </span>
            <p className="mt-1 text-xs text-[#1A1A1E]/60">Щомісячний регулярний дохід</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#1A1A1E]/10 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
              Рахунки підписок
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Receipt className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-3xl font-extrabold text-[#1A1A1E] tabular-nums">{totalInvoices}</span>
            <p className="mt-1 text-xs text-[#1A1A1E]/60">Сформовано інвойсів</p>
          </div>
        </div>
      </div>

      {/* Quick Impersonation / Manage Complex Section */}
      <div className="rounded-3xl border border-[#1A1A1E]/10 bg-white p-6 sm:p-8 shadow-xs space-y-5">
        <div className="flex items-center justify-between gap-3 pb-4 border-b border-[#1A1A1E]/10">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C09A18] mb-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Швидкий перехід у режим хоста</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-[#1A1A1E]">
              Останні підключені локації
            </h2>
          </div>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-xs font-semibold text-[#1A1A1E]/70 hover:text-[#C09A18]"
          >
            <Link href="/admin/locations">
              <span>Усі локації →</span>
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {locations.slice(0, 4).map((loc) => {
            const cottageCount = loc._count?.accommodations ?? 0;
            const serviceCount = loc._count?.services ?? 0;

            return (
              <div
                key={loc.id}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-[#1A1A1E]/10 bg-[#ECECEE]/30 hover:border-[#C09A18] hover:bg-white transition-all p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-[#1A1A1E] truncate group-hover:text-[#C09A18] transition-colors">
                    {loc.name}
                  </h3>
                  <p className="text-[11px] text-[#1A1A1E]/60 flex items-center gap-1.5 mt-0.5 truncate">
                    <MapPin className="h-3 w-3 shrink-0 text-[#C09A18]" />
                    <span className="truncate">{loc.city}</span>
                    <span>•</span>
                    <span>{cottageCount} котеджів</span>
                    <span>•</span>
                    <span>{serviceCount} послуг</span>
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleManageLocation(loc.id)}
                  className="h-8 px-3 bg-[#1A1A1E] hover:bg-[#2D2A26] text-white hover:text-[#C09A18] text-xs font-bold rounded-xl gap-1.5 cursor-pointer shadow-xs shrink-0"
                >
                  <span>Керувати</span>
                  <ArrowRight className="h-3 w-3 text-[#C09A18]" />
                </Button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Breakdown by Subscription Tier */}
      <div className="rounded-3xl border border-[#1A1A1E]/10 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-[#1A1A1E]/10">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C09A18] mb-1">
              <Receipt className="w-3.5 h-3.5" />
              <span>Тарифікація хостів</span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-[#1A1A1E]">
              Розподіл підписок за тарифами
            </h2>
          </div>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="text-xs text-[#1A1A1E]/70 hover:text-[#C09A18]"
          >
            <Link href="/admin/subscriptions">
              <span>Детальний білінг →</span>
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-[#1A1A1E]/10 p-5 bg-[#ECECEE]/30 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1A1A1E]/50 block">
              Базовий (FREE)
            </span>
            <p className="text-2xl font-extrabold text-[#1A1A1E] tabular-nums">
              {freeCount} хостів
            </p>
            <p className="text-xs text-[#1A1A1E]/60">Обмеження до 1 котеджу • 0 ₴/міс</p>
          </div>

          <div className="rounded-2xl border border-[#C09A18]/30 p-5 bg-[#C09A18]/5 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#C09A18] block">
              Стандарт (STANDARD)
            </span>
            <p className="text-2xl font-extrabold text-[#1A1A1E] tabular-nums">
              {standardCount} хостів
            </p>
            <p className="text-xs text-[#1A1A1E]/60">До 5 котеджів • 800 ₴/міс</p>
          </div>

          <div className="rounded-2xl border border-[#1A1A1E]/20 p-5 bg-[#1A1A1E]/5 space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1A1A1E] block">
              Профі (EXTENDED)
            </span>
            <p className="text-2xl font-extrabold text-[#1A1A1E] tabular-nums">
              {extendedCount} хостів
            </p>
            <p className="text-xs text-[#1A1A1E]/60">Без обмежень • 2 000 ₴/міс</p>
          </div>
        </div>
      </div>
    </div>
  );
}
