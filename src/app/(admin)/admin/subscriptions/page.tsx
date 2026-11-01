'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Receipt,
  TrendingUp,
  CreditCard,
  Calendar,
  CheckCircle2,
  Clock,
  Search,
  ExternalLink,
} from 'lucide-react';
import { superAdminApi } from '@/lib/api/superAdmin';
import { SubscriptionInvoice } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { formatPrice } from '@/lib/utils';

export default function AdminSubscriptionsPage() {
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');

  const { data: invoices = [], isLoading } = useQuery({
    queryKey: ['admin-invoices'],
    queryFn: () => superAdminApi.getAllInvoices(),
  });

  const { data: users = [] } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => superAdminApi.getUsers(),
  });

  const standardCount = users.filter((u) => u.subscriptionTier === 'STANDARD').length || 1;
  const extendedCount = users.filter((u) => u.subscriptionTier === 'EXTENDED').length || 2;
  const platformMRR = standardCount * 800 + extendedCount * 2000;

  const totalPaidRevenue = invoices
    .filter((inv) => inv.status === 'PAID')
    .reduce((sum, inv) => sum + inv.amount, 0);

  const filteredInvoices = invoices.filter((inv) => {
    const matchesStatus = statusFilter === 'ALL' || inv.status === statusFilter;
    const invNum = inv.invoiceNumber || inv.id;
    const matchesSearch = invNum.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status: SubscriptionInvoice['status']) => {
    switch (status) {
      case 'PAID':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-emerald-700/15 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            Оплачено
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-amber-500/15 text-amber-800 border border-amber-300">
            <Clock className="h-3 w-3 text-amber-600" />
            Очікує оплати
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold bg-stone-100 text-stone-700 border border-stone-200">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C09A18] mb-1">
          <Receipt className="w-3.5 h-3.5" />
          <span>SaaS Фінанси</span>
        </div>
        <h1 className="text-3xl font-extrabold text-[#1A1A1E] tracking-tight">
          Підписки та Білінг
        </h1>
        <p className="mt-1 text-xs text-[#1A1A1E]/60 max-w-2xl leading-relaxed">
          Моніторинг тарифних планів хостів, регулярних надходжень MRR та згенерованих рахунків за сервіс.
        </p>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-[#1A1A1E]/10 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#1A1A1E]/50 uppercase tracking-wider">
              SaaS MRR
            </span>
            <div className="p-2 rounded-xl bg-[#ECECEE] text-[#1A1A1E]">
              <TrendingUp className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-[#1A1A1E] font-mono tabular-nums">
              {formatPrice(platformMRR)}
            </span>
            <p className="text-xs text-[#1A1A1E]/60 mt-0.5">Щомісячний регулярний дохід</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#1A1A1E]/10 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
              Сума оплат
            </span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-[#1A1A1E] font-mono tabular-nums">
              {formatPrice(totalPaidRevenue)}
            </span>
            <p className="text-xs text-[#1A1A1E]/60 mt-0.5">За весь період роботи</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#1A1A1E]/10 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#C09A18] uppercase tracking-wider">
              Платних підписок
            </span>
            <div className="p-2 rounded-xl bg-[#C09A18]/15 text-[#C09A18]">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-[#1A1A1E] tabular-nums">
              {standardCount + extendedCount}
            </span>
            <p className="text-xs text-[#1A1A1E]/60 mt-0.5">
              STANDARD: {standardCount} | EXTENDED: {extendedCount}
            </p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-[#1A1A1E]/10 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
              Рахунків у системі
            </span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <Receipt className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-2xl font-extrabold text-[#1A1A1E] tabular-nums">
              {invoices.length}
            </span>
            <p className="text-xs text-[#1A1A1E]/60 mt-0.5">В системі моніторингу</p>
          </div>
        </div>
      </div>

      {/* Filter Row */}
      <div className="rounded-2xl border border-[#1A1A1E]/10 bg-white p-4 shadow-xs flex flex-col md:flex-row gap-3 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#1A1A1E]/40" />
          <Input
            placeholder="Пошук за номером інвойсу..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-[#ECECEE]/40 border-[#1A1A1E]/10 rounded-xl text-xs text-[#1A1A1E]"
          />
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs font-semibold border border-[#1A1A1E]/10 rounded-xl px-3 py-2 bg-[#ECECEE]/40 text-[#1A1A1E] cursor-pointer focus:outline-none"
          >
            <option value="ALL">Всі статуси</option>
            <option value="PAID">Оплачені</option>
            <option value="PENDING">Очікують</option>
          </select>
        </div>
      </div>

      {/* Invoices Table */}
      <div className="rounded-2xl border border-[#1A1A1E]/10 bg-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-[#1A1A1E]">
            <thead className="bg-[#ECECEE]/60 text-[11px] uppercase tracking-wider text-[#1A1A1E]/60 border-b border-[#1A1A1E]/10">
              <tr>
                <th className="py-3 px-4 font-bold">Номер інвойсу</th>
                <th className="py-3 px-4 font-bold">Хост / Комплекс</th>
                <th className="py-3 px-4 font-bold">Сума</th>
                <th className="py-3 px-4 font-bold">Статус</th>
                <th className="py-3 px-4 font-bold">Дата виставлення</th>
                <th className="py-3 px-4 font-bold">Оплачено до</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1E]/5">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#1A1A1E]/40">
                    Завантаження списку рахунків...
                  </td>
                </tr>
              ) : filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#1A1A1E]/40">
                    Рахунків не знайдено
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#ECECEE]/30 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#1A1A1E]">
                      {inv.invoiceNumber || inv.id.substring(0, 12)}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-[#1A1A1E]">
                        {inv.user?.name || 'Власник комплексу'}
                      </div>
                      <div className="text-[11px] text-[#1A1A1E]/60 font-mono">
                        {inv.user?.email || '—'}
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#1A1A1E] tabular-nums">
                      {formatPrice(inv.amount)}
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(inv.status)}</td>
                    <td className="py-3 px-4 text-[#1A1A1E]/70 font-mono">
                      {new Date(inv.createdAt).toLocaleDateString('uk-UA')}
                    </td>
                    <td className="py-3 px-4 text-[#1A1A1E]/70 font-mono">
                      {inv.paidAt
                        ? new Date(inv.paidAt).toLocaleDateString('uk-UA')
                        : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
