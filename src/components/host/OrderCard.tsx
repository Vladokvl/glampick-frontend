'use client';

import React from 'react';
import { Phone, CheckCircle2, CreditCard, Plus, XCircle, Eye, Calendar } from 'lucide-react';
import { Order } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';

interface OrderCardProps {
  order: Order;
  onConfirm: (id: string) => void;
  onMarkPaid: (id: string) => void;
  onCancel: (id: string) => void;
  onOpenAddItem: (order: Order) => void;
  onViewDetails?: (order: Order) => void;
}

export function OrderCard({
  order,
  onConfirm,
  onMarkPaid,
  onCancel,
  onOpenAddItem,
  onViewDetails,
}: OrderCardProps) {
  const isPending =
    order.status === 'PENDING_APPROVAL' || order.status === 'PENDING_CONFIRMATION';
  const isConfirmed = order.status === 'CONFIRMED' || order.status === 'PAID';
  const isPaid = order.paymentStatus === 'PAID' || order.status === 'PAID';

  const formatItemDate = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      return new Date(dateStr).toLocaleDateString('uk-UA', {
        day: '2-digit',
        month: 'short',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <Card className="overflow-hidden border border-[#1A1A1E]/10 bg-white shadow-xs hover:border-[#C09A18] transition-all rounded-2xl">
      <CardContent className="p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#1A1A1E]/10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm font-bold text-[#1A1A1E] bg-[#ECECEE] px-2.5 py-1 rounded-lg">
              #{order.id.slice(0, 8)}
            </span>
            {isPending && (
              <Badge variant="secondary" className="bg-amber-50 text-amber-900 border border-amber-200 font-semibold">
                Очікує підтвердження
              </Badge>
            )}
            {isConfirmed && (
              <Badge variant="default" className="bg-[#1A1A1E] text-white font-semibold">
                Підтверджено
              </Badge>
            )}
            {order.status === 'CANCELLED' && (
              <Badge variant="destructive" className="bg-red-50 text-red-800 border border-red-200 font-semibold">
                Скасовано
              </Badge>
            )}
            {order.status === 'EXPIRED' && (
              <Badge variant="secondary" className="bg-stone-100 text-stone-600 font-semibold">
                Протерміновано
              </Badge>
            )}
            {isPaid ? (
              <Badge variant="secondary" className="bg-[#C09A18]/15 text-[#8F7210] border border-[#C09A18]/30 font-semibold">
                Сплачено
              </Badge>
            ) : (
              <Badge variant="secondary" className="bg-[#F5F5F7] text-stone-700 border border-[#1A1A1E]/10">
                {order.isDeposit ? 'Очікує завдаток' : 'Оплата на місці'}
              </Badge>
            )}
            {order.createdAt && (
              <span className="text-xs text-stone-400 flex items-center gap-1 tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-[#C09A18]" />
                {new Date(order.createdAt).toLocaleDateString('uk-UA')}
              </span>
            )}
          </div>

          <div className="text-left lg:text-right tabular-nums">
            <span className="text-xl font-extrabold text-[#1A1A1E]">
              {formatPrice(Number(order.totalPrice) || 0)}
            </span>
            {Number(order.depositAmount) > 0 && (
              <p className="text-xs text-stone-500 font-medium">
                Завдаток: {formatPrice(Number(order.depositAmount))}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4 text-sm text-stone-700">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Гість
            </span>
            <p className="font-bold text-[#1A1A1E] mt-0.5">{order.guestName || 'Гість комплексу'}</p>
            {order.guestPhone && (
              <a
                href={`tel:${order.guestPhone}`}
                className="text-xs text-[#1A1A1E] hover:text-[#C09A18] hover:underline flex items-center gap-1 mt-0.5 tabular-nums font-semibold"
              >
                <Phone className="h-3 w-3 text-[#C09A18]" />
                {order.guestPhone}
              </a>
            )}
          </div>

          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Заброньовані позиції
            </span>
            <div className="mt-1 space-y-1 text-xs font-semibold text-[#1A1A1E]">
              {order.items?.map((item) => {
                const startStr = formatItemDate(item.startTime || item.startDate);
                const endStr = formatItemDate(item.endTime || item.endDate);
                return (
                  <div key={item.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">
                      • {item.accommodation?.name || item.service?.name || 'Послуга'}
                    </span>
                    <span className="text-stone-500 tabular-nums shrink-0 font-normal">
                      {startStr}
                      {endStr && endStr !== startStr ? ` – ${endStr}` : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
              Коментар до замовлення
            </span>
            <p className="mt-1 text-xs text-stone-600 leading-relaxed">
              {order.comment || order.notes
                ? `«${order.comment || order.notes}»`
                : 'Без додаткових побажань'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#1A1A1E]/10">
          <div>
            {onViewDetails && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onViewDetails(order)}
                className="gap-1.5 text-stone-700 hover:text-[#1A1A1E] hover:bg-[#ECECEE] rounded-xl"
              >
                <Eye className="h-4 w-4 text-[#C09A18]" />
                <span>Деталі замовлення</span>
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isPending && (
              <Button
                size="sm"
                variant="ochre"
                onClick={() => onConfirm(order.id)}
                className="gap-1.5 rounded-xl font-bold"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Підтвердити</span>
              </Button>
            )}

            {!isPaid && order.status !== 'CANCELLED' && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onMarkPaid(order.id)}
                className="gap-1.5 border-[#1A1A1E]/20 text-[#1A1A1E] hover:bg-[#ECECEE] rounded-xl"
              >
                <CreditCard className="h-4 w-4 text-[#C09A18]" />
                <span>Оплачено на місці</span>
              </Button>
            )}

            {order.status !== 'CANCELLED' && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onOpenAddItem(order)}
                className="gap-1.5 rounded-xl border-[#1A1A1E]/15"
              >
                <Plus className="h-4 w-4 text-[#C09A18]" />
                <span>Додати послугу</span>
              </Button>
            )}

            {order.status !== 'CANCELLED' && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => onCancel(order.id)}
                className="text-red-700 hover:bg-red-50 rounded-xl"
              >
                <XCircle className="h-4 w-4 mr-1 text-red-500" />
                <span>Скасувати</span>
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
export default OrderCard;
