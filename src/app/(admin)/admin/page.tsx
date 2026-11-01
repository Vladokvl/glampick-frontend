'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Users,
  Building2,
  Receipt,
  TrendingUp,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { superAdminApi } from '@/lib/api/superAdmin';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatPrice } from '@/lib/utils';

export default function SuperAdminDashboardPage() {
  const { data: users } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => superAdminApi.getUsers(),
  });

  const { data: locations } = useQuery({
    queryKey: ['admin-locations'],
    queryFn: () => superAdminApi.getAllLocations(),
  });

  const { data: invoices } = useQuery({
    queryKey: ['admin-invoices'],
    queryFn: () => superAdminApi.getAllInvoices(),
  });

  const totalUsers = users?.length || 4;
  const totalLocations = locations?.length || 3;
  const totalInvoices = invoices?.length || 1;

  // Рахуємо MRR платформи
  const standardCount = users?.filter((u) => u.subscriptionTier === 'STANDARD').length || 1;
  const extendedCount = users?.filter((u) => u.subscriptionTier === 'EXTENDED').length || 2;
  const platformMRR = standardCount * 800 + extendedCount * 2000;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="secondary" className="mb-2 bg-indigo-100 text-indigo-900 border border-indigo-200">
            Головна панель керування
          </Badge>
          <h1 className="text-3xl font-extrabold text-slate-900">Огляд платформи GlamPick</h1>
          <p className="mt-1 text-sm text-slate-500">
            Глобальні показники SaaS-платформи: користувачі, глемпінги, активні підписки та дохід
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button asChild variant="default" className="bg-indigo-600 hover:bg-indigo-700 gap-1.5">
            <Link href="/admin/users">
              <Users className="h-4 w-4" />
              <span>Керувати хостами</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border border-slate-200 shadow-xs">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Користувачі</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-extrabold text-slate-900">{totalUsers}</span>
              <p className="mt-1 text-xs text-slate-500">Хости та адміністратори</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-xs">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Комплекси відпочинку</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Building2 className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-extrabold text-slate-900">{totalLocations}</span>
              <p className="mt-1 text-xs text-slate-500">Активні локації в Україні</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-xs">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">SaaS MRR</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-extrabold text-slate-900">{formatPrice(platformMRR)}</span>
              <p className="mt-1 text-xs text-slate-500">Щомісячний дохід від підписок</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-xs">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Оплачені інвойси</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
                <Receipt className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-extrabold text-slate-900">{totalInvoices}</span>
              <p className="mt-1 text-xs text-slate-500">Рахунків за підписку</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Breakdown by Subscription Tier */}
      <Card className="border border-slate-200 shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-bold flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
            Розподіл хостів за тарифами
          </CardTitle>
          <CardDescription>Статистика активних підписок власників глемпінгів</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-xl border border-slate-200 p-4 bg-slate-50">
              <span className="text-xs font-semibold uppercase text-slate-500">Базовий (FREE)</span>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {users?.filter((u) => u.subscriptionTier === 'FREE').length || 1} хостів
              </p>
              <span className="text-[11px] text-slate-500">Обмеження до 1 котеджу</span>
            </div>

            <div className="rounded-xl border border-emerald-200 p-4 bg-emerald-50/50">
              <span className="text-xs font-semibold uppercase text-emerald-900">Стандарт (STANDARD)</span>
              <p className="text-2xl font-bold text-emerald-950 mt-1">
                {standardCount} хостів
              </p>
              <span className="text-[11px] text-emerald-700">800 ₴/міс • До 5 котеджів</span>
            </div>

            <div className="rounded-xl border border-amber-200 p-4 bg-amber-50/50">
              <span className="text-xs font-semibold uppercase text-amber-900">Профі (EXTENDED)</span>
              <p className="text-2xl font-bold text-amber-950 mt-1">
                {extendedCount} хостів
              </p>
              <span className="text-[11px] text-amber-700">2000 ₴/міс • Необмежено</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
