"use client";

import React, { useState, useMemo } from 'react';
import { 
  format, 
  addMonths, 
  subMonths, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay, 
  startOfDay,
  parseISO
} from 'date-fns';
import { uk } from 'date-fns/locale';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Wrench, 
  Trash2,
  CheckCircle2, 
  Clock
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useHostLocation } from '@/hooks/useHostLocation';
import { adminApi } from '@/lib/api/admin';
import { DEMO_HOST_ORDERS, DEMO_BLACKOUT_DATES } from '@/lib/mocks/demoData';
import CreateBlackoutModal from '@/components/modals/CreateBlackoutModal';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function HostCalendarPage() {
  const queryClient = useQueryClient();
  const { activeLocationId } = useHostLocation();
  
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isBlackoutModalOpen, setIsBlackoutModalOpen] = useState(false);
  const [prefillData, setPrefillData] = useState<{
    date?: string;
    accommodationId?: string;
    serviceId?: string;
  }>({});

  // --- Data Fetching ---

  const { data: accommodations = [] } = useQuery({
    queryKey: ['admin-accommodations', activeLocationId],
    queryFn: () => adminApi.getAccommodations(activeLocationId),
    enabled: !!activeLocationId,
  });

  const { data: services = [] } = useQuery({
    queryKey: ['admin-services', activeLocationId],
    queryFn: () => adminApi.getServices(activeLocationId),
    enabled: !!activeLocationId,
  });

  const { data: orders = [] } = useQuery({
    queryKey: ['admin-orders', activeLocationId],
    queryFn: async () => {
      try {
        return await adminApi.getLocationOrders(activeLocationId);
      } catch {
        return [];
      }
    },
    enabled: !!activeLocationId,
  });

  const { data: blackouts = [] } = useQuery({
    queryKey: ['admin-blackouts', activeLocationId],
    queryFn: async () => {
      try {
        return await adminApi.getBlackoutDates(activeLocationId);
      } catch {
        return [];
      }
    },
    enabled: !!activeLocationId,
  });

  const deleteBlackoutMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteBlackoutDate(id),
    onSuccess: () => {
      toast.success('Блокування успішно видалено');
      queryClient.invalidateQueries({ queryKey: ['admin-blackouts'] });
    },
    onError: () => toast.error('Помилка при видаленні'),
  });

  // --- Calendar Logic ---

  const daysInMonth = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const resources = useMemo(() => [
    ...accommodations.map(a => ({ id: a.id, name: a.name, type: 'ACCOMMODATION' as const })),
    ...services.map(s => ({ id: s.id, name: s.name, type: 'SERVICE' as const }))
  ], [accommodations, services]);

  const getCellStatus = (resourceId: string, resourceType: 'ACCOMMODATION' | 'SERVICE', date: Date) => {
    const day = startOfDay(date);

    const blackout = blackouts.find(b => {
      const start = startOfDay(parseISO(b.startDate));
      const end = startOfDay(parseISO(b.endDate));
      const matchesResource = 
        (!b.accommodationId && !b.serviceId) ||
        (resourceType === 'ACCOMMODATION' && b.accommodationId === resourceId) ||
        (resourceType === 'SERVICE' && b.serviceId === resourceId);
      
      return matchesResource && day >= start && day <= end;
    });
    if (blackout) return { type: 'BLACKOUT', data: blackout };

    const activeOrders = orders.filter((o) => o.status !== 'CANCELLED');
    const orderItem = activeOrders
      .flatMap((o) => (o.items || []).map((i) => ({ ...i, orderStatus: o.status })))
      .find((item) => {
        const rawStart = item.startDate || (item as any).startTime;
        const rawEnd = item.endDate || (item as any).endTime || rawStart;
        if (!rawStart) return false;
        const start = startOfDay(parseISO(rawStart));
        const end = startOfDay(parseISO(rawEnd));
        const matchesResource =
          (resourceType === 'ACCOMMODATION' && item.accommodationId === resourceId) ||
          (resourceType === 'SERVICE' && item.serviceId === resourceId);

        return matchesResource && day >= start && day <= end;
      });

    if (orderItem) {
      if (['CONFIRMED', 'COMPLETED'].includes(orderItem.orderStatus)) return { type: 'CONFIRMED', data: orderItem };
      if (['PENDING_PAYMENT', 'PENDING_CONFIRMATION'].includes(orderItem.orderStatus)) return { type: 'PENDING', data: orderItem };
    }

    return null;
  };

  const handleCellClick = (resourceId: string, resourceType: 'ACCOMMODATION' | 'SERVICE', date: Date) => {
    const status = getCellStatus(resourceId, resourceType, date);
    if (!status) {
      setPrefillData({
        date: format(date, 'yyyy-MM-dd'),
        accommodationId: resourceType === 'ACCOMMODATION' ? resourceId : undefined,
        serviceId: resourceType === 'SERVICE' ? resourceId : undefined,
      });
      setIsBlackoutModalOpen(true);
    }
  };

  return (
    <div className="space-y-8 pb-20 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#1A1A1E]/10">
        <div className="flex flex-wrap items-center gap-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1A1E]">Календар зайнятості</h1>
          <div className="flex items-center bg-white border border-[#1A1A1E]/15 rounded-xl p-1 shadow-2xs">
            <button
              onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
              className="p-1.5 hover:bg-[#ECECEE] rounded-lg transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4 text-[#1A1A1E]" />
            </button>
            <span className="px-4 font-bold text-sm text-[#1A1A1E] min-w-[140px] text-center capitalize">
              {format(currentMonth, 'LLLL yyyy', { locale: uk })}
            </span>
            <button
              onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
              className="p-1.5 hover:bg-[#ECECEE] rounded-lg transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4 text-[#1A1A1E]" />
            </button>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentMonth(new Date())}
            className="rounded-xl border-[#1A1A1E]/15"
          >
            Сьогодні
          </Button>
        </div>

        <Button
          onClick={() => { setPrefillData({}); setIsBlackoutModalOpen(true); }}
          variant="ochre"
          className="rounded-xl shadow-xs"
        >
          <Plus className="w-4 h-4 mr-2" />
          <span>Заблокувати дати</span>
        </Button>
      </div>

      <Card className="overflow-hidden border border-[#1A1A1E]/10 shadow-xs rounded-2xl bg-white">
        <div className="overflow-x-auto">
          <div className="min-w-[1000px]">
            <div className="flex border-b border-[#1A1A1E]/10 bg-[#F5F5F7]">
              <div className="w-64 shrink-0 p-4 border-r border-[#1A1A1E]/10 font-bold text-stone-500 text-xs uppercase tracking-wider">
                Ресурс / Об'єкт
              </div>
              <div className="flex flex-1">
                {daysInMonth.map((day) => {
                  const isToday = isSameDay(day, new Date());
                  return (
                    <div
                      key={day.toString()}
                      className={`flex-1 min-w-[40px] py-3 text-center border-r border-[#1A1A1E]/5 last:border-r-0 ${
                        isToday ? 'bg-[#C09A18]/15 border-b-2 border-b-[#C09A18]' : ''
                      }`}
                    >
                      <div className="text-[10px] text-stone-500 uppercase font-bold">{format(day, 'eee', { locale: uk })}</div>
                      <div className={`text-sm font-bold tabular-nums ${isToday ? 'text-[#1A1A1E]' : 'text-stone-700'}`}>
                        {format(day, 'd')}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="divide-y divide-[#1A1A1E]/10">
              {resources.map((res) => (
                <div key={`${res.type}-${res.id}`} className="flex hover:bg-[#F5F5F7]/40 transition-colors group">
                  <div className="w-64 shrink-0 p-4 border-r border-[#1A1A1E]/10 flex items-center gap-3">
                    <div className={`w-2.5 h-2.5 rounded-full ${res.type === 'ACCOMMODATION' ? 'bg-[#C09A18]' : 'bg-[#1A1A1E]'}`} />
                    <span className="text-sm font-semibold text-[#1A1A1E] truncate">{res.name}</span>
                  </div>
                  <div className="flex flex-1">
                    {daysInMonth.map((day) => {
                      const status = getCellStatus(res.id, res.type, day);
                      return (
                        <div
                          key={day.toString()}
                          onClick={() => handleCellClick(res.id, res.type, day)}
                          className={`flex-1 min-w-[40px] h-14 border-r border-[#1A1A1E]/5 last:border-r-0 relative cursor-pointer transition-all ${
                            !status ? 'hover:bg-[#ECECEE]/60' : ''
                          }`}
                        >
                          {status?.type === 'CONFIRMED' && (
                            <div className="absolute inset-1 bg-[#1A1A1E] rounded-lg shadow-xs flex items-center justify-center text-[#C09A18]" title="Підтверджено">
                              <CheckCircle2 className="w-4 h-4" />
                            </div>
                          )}
                          {status?.type === 'PENDING' && (
                            <div className="absolute inset-1 bg-[#C09A18] rounded-lg shadow-xs flex items-center justify-center text-[#1A1A1E]" title="Очікує оплати/підтвердження">
                              <Clock className="w-4 h-4" />
                            </div>
                          )}
                          {status?.type === 'BLACKOUT' && (
                            <div
                              className="absolute inset-0 bg-[#2D2A26] flex items-center justify-center text-stone-300 overflow-hidden"
                              title="Технічне блокування"
                              style={{ backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 10px, rgba(255,255,255,0.06) 10px, rgba(255,255,255,0.06) 20px)' }}
                            >
                              <Wrench className="w-4 h-4 text-[#C09A18]" />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Active Blackouts Table */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Wrench className="w-5 h-5 text-[#C09A18]" />
          <h2 className="text-xl font-bold text-[#1A1A1E]">Активні технічні закриття дат (блекаути)</h2>
        </div>
        <Card className="overflow-hidden border border-[#1A1A1E]/10 rounded-2xl bg-white shadow-xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#F5F5F7] border-b border-[#1A1A1E]/10">
                <th className="px-6 py-3.5 font-bold text-stone-600 uppercase tracking-wider">Об'єкт</th>
                <th className="px-6 py-3.5 font-bold text-stone-600 uppercase tracking-wider">Період</th>
                <th className="px-6 py-3.5 font-bold text-stone-600 uppercase tracking-wider">Причина</th>
                <th className="px-6 py-3.5 font-bold text-stone-600 uppercase tracking-wider text-right">Дії</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1A1A1E]/10">
              {blackouts.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-stone-500">
                    Немає активних закриттів дат. Натисніть на вільну комірку або кнопку вгорі для закриття на техобслуговування.
                  </td>
                </tr>
              ) : (
                blackouts.map((b) => (
                  <tr key={b.id} className="hover:bg-[#F5F5F7]/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-[#1A1A1E]">
                      {b.accommodation?.name || b.service?.name || 'Весь комплекс'}
                    </td>
                    <td className="px-6 py-4 font-mono font-medium text-stone-700 tabular-nums">
                      {format(parseISO(b.startDate), 'dd.MM.yyyy')} — {format(parseISO(b.endDate), 'dd.MM.yyyy')}
                    </td>
                    <td className="px-6 py-4 text-stone-600">{b.reason || 'Планові роботи'}</td>
                    <td className="px-6 py-4 text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl"
                        onClick={() => deleteBlackoutMutation.mutate(b.id)}
                      >
                        <Trash2 className="w-4 h-4 mr-1.5" />
                        <span>Зняти</span>
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Card>
      </div>

      <CreateBlackoutModal 
        isOpen={isBlackoutModalOpen}
        onOpenChange={setIsBlackoutModalOpen}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['admin-blackouts'] })}
        locationId={activeLocationId}
        accommodations={accommodations}
        services={services}
        defaultTargetType={prefillData.accommodationId ? 'accommodation' : prefillData.serviceId ? 'service' : 'location'}
        defaultTargetId={prefillData.accommodationId || prefillData.serviceId || ''}
        defaultStartTime={prefillData.date ? `${prefillData.date}T12:00` : undefined}
        defaultEndTime={prefillData.date ? `${prefillData.date}T20:00` : undefined}
      />
    </div>
  );
}
