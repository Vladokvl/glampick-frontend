'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { adminApi } from '@/lib/api/admin';
import { Order } from '@/lib/types';
import { useHostLocation } from '@/hooks/useHostLocation';
import { OrderCard } from '@/components/host/OrderCard';
import { AddServiceItemModal } from '@/components/modals/AddServiceItemModal';
import { OrderDetailModal } from '@/components/modals/OrderDetailModal';
import { ManualBookingModal } from '@/components/modals/ManualBookingModal';
import { DeleteConfirmModal } from '@/components/modals/DeleteConfirmModal';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function HostOrdersPage() {
  const { locationId, location } = useHostLocation();
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [cancelOrderId, setCancelOrderId] = useState<string | null>(null);
  const [showAddItemModal, setShowAddItemModal] = useState(false);
  const [showManualBookingModal, setShowManualBookingModal] = useState(false);

  const { data: orders, refetch } = useQuery({
    queryKey: ['host-orders', locationId, selectedStatus],
    queryFn: async () => {
      if (!locationId) return [];
      try {
        const res = await adminApi.getOrdersByLocation(locationId);
        return Array.isArray(res) ? res : [];
      } catch {
        return [];
      }
    },
  });

  const { data: hostServices = [] } = useQuery({
    queryKey: ['host-services', locationId],
    queryFn: async () => {
      if (!locationId) return [];
      try {
        return await adminApi.getServices(locationId);
      } catch {
        return [];
      }
    },
    enabled: !!locationId,
  });

  const { data: hostAccommodations = [] } = useQuery({
    queryKey: ['host-accommodations', locationId],
    queryFn: async () => {
      if (!locationId) return [];
      try {
        return await adminApi.getAccommodations(locationId);
      } catch {
        return [];
      }
    },
    enabled: !!locationId,
  });

  const orderList = orders || [];
  const pendingRefundsCount = orderList.filter((o) => o.refundStatus === 'REQUESTED').length;

  const handleConfirm = async (orderId: string) => {
    try {
      await adminApi.confirmOrder(orderId);
      toast.success(`Замовлення #${orderId.slice(0, 8)} успішно підтверджено`);
      refetch();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Помилка підтвердження замовлення';
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  const handleMarkPaid = async (orderId: string) => {
    try {
      await adminApi.markOrderPaid(orderId);
      toast.success(`Замовлення #${orderId.slice(0, 8)} позначено як оплачене`);
      refetch();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Помилка оновлення статусу оплати';
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  const handleConfirmCancel = async () => {
    if (!cancelOrderId) return;
    try {
      await adminApi.cancelOrder(cancelOrderId);
      toast.success(`Замовлення #${cancelOrderId.slice(0, 8)} скасовано`);
      setCancelOrderId(null);
      refetch();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Помилка скасування замовлення';
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  const handleApproveRefund = async (orderId: string) => {
    try {
      await adminApi.approveRefund(orderId);
      toast.success(`Повернення коштів для замовлення #${orderId.slice(0, 8)} схвалено`);
      refetch();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Помилка схвалення повернення';
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  const handleRejectRefund = async (orderId: string) => {
    try {
      await adminApi.rejectRefund(orderId, 'Відхилено адміністрацією комплексу');
      toast.info(`Запит на повернення для замовлення #${orderId.slice(0, 8)} відхилено`);
      refetch();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Помилка відхилення повернення';
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    }
  };

  const handleAddExtraItem = async (name: string, price: number) => {
    if (!activeOrder) return;
    toast.success(`Додано «${name}» (+${price.toLocaleString('uk-UA')} ₴) до замовлення #${activeOrder.id.slice(0, 8)}`);
    refetch();
  };

  const filteredOrders = orderList.filter((o) => {
    if (selectedStatus !== 'ALL') {
      if (selectedStatus === 'PENDING_APPROVAL') {
        if (
          o.status !== 'PENDING_APPROVAL' &&
          o.status !== 'PENDING_CONFIRMATION' &&
          o.status !== 'PENDING_PAYMENT'
        ) {
          return false;
        }
      } else if (selectedStatus === 'CONFIRMED') {
        if (o.status !== 'CONFIRMED' && o.status !== 'COMPLETED' && o.status !== 'PAID') {
          return false;
        }
      } else if (selectedStatus === 'REFUNDS') {
        if (o.refundStatus !== 'REQUESTED' && o.refundStatus !== 'APPROVED' && o.refundStatus !== 'REJECTED') {
          return false;
        }
      } else if (o.status !== selectedStatus) {
        return false;
      }
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = o.guestName?.toLowerCase().includes(q);
      const matchPhone = o.guestPhone?.toLowerCase().includes(q);
      const matchId = o.id.toLowerCase().includes(q);
      return Boolean(matchName || matchPhone || matchId);
    }

    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#1A1A1E]/10">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1A1E]">Замовлення комплексу</h1>
          <p className="text-sm text-stone-600 mt-1">
            Перегляд бронювань, підтвердження ручних заявок та додавання послуг до чеку гостя
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            onClick={() => setShowManualBookingModal(true)}
            className="gap-2 bg-[#1A1A1E] text-white hover:bg-black rounded-xl font-bold cursor-pointer shadow-xs"
          >
            <Plus className="h-4 w-4 text-[#C09A18]" />
            <span>Створити бронь вручну</span>
          </Button>

          <div className="flex flex-wrap items-center gap-1.5 bg-white p-1.5 rounded-2xl border border-[#1A1A1E]/10 shadow-xs">
          {[
            { id: 'ALL', label: 'Всі' },
            { id: 'PENDING_APPROVAL', label: 'Очікують підтвердження' },
            { id: 'CONFIRMED', label: 'Підтверджені' },
            {
              id: 'REFUNDS',
              label: 'Запити на повернення',
              badge: pendingRefundsCount > 0 ? pendingRefundsCount : null,
            },
            { id: 'CANCELLED', label: 'Скасовані' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedStatus(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedStatus === tab.id
                  ? 'bg-[#1A1A1E] text-[#C09A18] shadow-2xs'
                  : 'text-stone-600 hover:bg-[#F5F5F7] hover:text-[#1A1A1E]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge && (
                <span className="bg-[#C09A18] text-[#1A1A1E] px-1.5 py-0.2 rounded-full text-[10px] font-extrabold tabular-nums">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-white p-3.5 rounded-2xl border border-[#1A1A1E]/10 shadow-xs">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C09A18]" />
          <Input
            placeholder="Пошук за ім'ям гостя, телефоном або номером замовлення..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 px-3 py-1 bg-[#F5F5F7] rounded-xl border border-[#1A1A1E]/5 tabular-nums">
          <Filter className="h-3.5 w-3.5 text-[#C09A18]" />
          <span>Знайдено: <strong className="text-[#1A1A1E]">{filteredOrders.length}</strong></span>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="rounded-2xl border border-[#1A1A1E]/10 bg-white p-12 text-center shadow-xs">
            <p className="text-base font-bold text-[#1A1A1E]">
              За обраними фільтрами замовлень не знайдено
            </p>
            <p className="text-xs text-stone-500 mt-1">
              Спробуйте змінити статус або очистити пошуковий запит
            </p>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onConfirm={handleConfirm}
              onMarkPaid={handleMarkPaid}
              onCancel={(id) => setCancelOrderId(id)}
              onApproveRefund={handleApproveRefund}
              onRejectRefund={handleRejectRefund}
              onOpenAddItem={(o) => {
                setActiveOrder(o);
                setShowAddItemModal(true);
              }}
              onViewDetails={(o) => setDetailOrder(o)}
            />
          ))
        )}
      </div>

      <AddServiceItemModal
        isOpen={showAddItemModal}
        onOpenChange={setShowAddItemModal}
        orderId={activeOrder?.id}
        availableServices={hostServices.length > 0 ? hostServices : location?.services || []}
        onAddItem={handleAddExtraItem}
        onSuccess={() => refetch()}
      />

      <OrderDetailModal
        isOpen={Boolean(detailOrder)}
        onOpenChange={(open) => {
          if (!open) setDetailOrder(null);
        }}
        order={detailOrder}
        onConfirmOrder={async (id) => {
          await handleConfirm(id);
          setDetailOrder(null);
        }}
        onMarkPaid={async (id) => {
          await handleMarkPaid(id);
          setDetailOrder(null);
        }}
        onCancelOrder={async (id) => {
          setDetailOrder(null);
          setCancelOrderId(id);
        }}
        onOpenAddService={(ord) => {
          setDetailOrder(null);
          setActiveOrder(ord);
          setShowAddItemModal(true);
        }}
        onApproveRefund={async (id) => {
          await handleApproveRefund(id);
          setDetailOrder(null);
        }}
        onRejectRefund={async (id) => {
          await handleRejectRefund(id);
          setDetailOrder(null);
        }}
      />

      <ManualBookingModal
        isOpen={showManualBookingModal}
        onOpenChange={setShowManualBookingModal}
        locationId={locationId}
        accommodations={hostAccommodations.length > 0 ? hostAccommodations : location?.accommodations || []}
        services={hostServices.length > 0 ? hostServices : location?.services || []}
        onSuccess={() => refetch()}
      />

      <DeleteConfirmModal
        isOpen={Boolean(cancelOrderId)}
        onClose={() => setCancelOrderId(null)}
        title="Скасувати бронювання?"
        description="Ви дійсно бажаєте скасувати це замовлення? Заброньовані дати у календарі стануть знову відкритими для інших гостей."
        onConfirm={handleConfirmCancel}
      />
    </div>
  );
}
