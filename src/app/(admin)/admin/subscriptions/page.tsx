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
} from 'lucide-react';
import { superAdminApi } from '@/lib/api/superAdmin';
import { SubscriptionInvoice } from '@/lib/types';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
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
          <Badge className="bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold gap-1">
            <CheckCircle2 className="h-3 w-3 text-emerald-600" />
            Оплачено
          </Badge>
        );
      case 'PENDING':
        return (
          <Badge className="bg-amber-100 text-amber-800 border border-amber-300 font-semibold gap-1">
            <Clock className="h-3 w-3 text-amber-600" />
            Очікує оплати
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Badge variant="secondary" className="mb-2 bg-indigo-100 text-indigo-900 border border-indigo-200">
          SaaS Фінанси
        </Badge>
        <h1 className="text-3xl font-extrabold text-slate-900">Підписки та Білінг</h1>
        <p className="mt-1 text-sm text-slate-500">
          Моніторинг тарифних планів хостів, регулярних надходжень MRR та рахунків
        </p>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border border-slate-200 shadow-xs">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">SaaS MRR</span>
              <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                <TrendingUp className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl font-bold text-slate-900">{formatPrice(platformMRR)}</span>
              <p className="text-xs text-slate-500 mt-0.5">Щомісячний регулярний дохід</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-xs">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Сума оплат</span>
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                <CreditCard className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl font-bold text-slate-900">{formatPrice(totalPaidRevenue)}</span>
              <p className="text-xs text-slate-500 mt-0.5">За весь період роботи</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-xs">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Платних підписок</span>
              <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                <CheckCircle2 className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl font-bold text-slate-900">{standardCount + extendedCount}</span>
              <p className="text-xs text-slate-500 mt-0.5">STANDARD: {standardCount} | EXTENDED: {extendedCount}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-slate-200 shadow-xs">
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Рахунків згенеровано</span>
              <div className="p-2 rounded-xl bg-purple-100 text-purple-700">
                <Receipt className="h-4 w-4" />
              </div>
            </div>
            <div className="mt-3">
              <span className="text-2xl font-bold text-slate-900">{invoices.length}</span>
              <p className="text-xs text-slate-500 mt-0.5">В системі моніторингу</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Row */}
      <Card className="border border-slate-200 shadow-xs">
        <CardContent className="p-4 flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Пошук за номером інвойсу..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-slate-50 border-slate-200 text-sm"
            />
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            {['ALL', 'PAID', 'PENDING', 'FAILED'].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  statusFilter === status
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {status === 'ALL' && 'Всі'}
                {status === 'PAID' && 'Оплачені'}
                {status === 'PENDING' && 'В очікуванні'}
                {status === 'FAILED' && 'Невдалі'}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Invoices Table */}
      <Card className="border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
              <tr>
                <th className="py-3 px-4 font-semibold">Номер інвойсу</th>
                <th className="py-3 px-4 font-semibold">Тариф</th>
                <th className="py-3 px-4 font-semibold">Період</th>
                <th className="py-3 px-4 font-semibold">Сума</th>
                <th className="py-3 px-4 font-semibold">Статус</th>
                <th className="py-3 px-4 font-semibold">Дата створення / оплати</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Завантаження інвойсів...
                  </td>
                </tr>
              ) : filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Рахунків не знайдено
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      {inv.invoiceNumber || inv.id}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant="outline" className="font-semibold text-slate-700">
                        {inv.tier}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      {inv.periodMonths} {inv.periodMonths === 1 ? 'місяць' : 'місяців'}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {formatPrice(inv.amount)}
                    </td>
                    <td className="py-3 px-4">{getStatusBadge(inv.status)}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">
                      <div>Створено: {new Date(inv.createdAt).toLocaleDateString('uk-UA')}</div>
                      {inv.paidAt && (
                        <div className="text-emerald-600 font-medium">
                          Оплачено: {new Date(inv.paidAt).toLocaleDateString('uk-UA')}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
