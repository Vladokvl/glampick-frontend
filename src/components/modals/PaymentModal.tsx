'use client';

import React from 'react';
import { CheckCircle2, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { CountdownTimer } from '@/components/common/CountdownTimer';
import { formatPrice } from '@/lib/utils';
import { OrderResponse } from '@/lib/types';

interface PaymentModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  order: OrderResponse | null;
  payNowAmount: number;
  isPaying: boolean;
  onSimulateMockPayment: () => void;
  onPayViaMonobank: () => void;
}

export function PaymentModal({
  isOpen,
  onOpenChange,
  order,
  payNowAmount,
  isPaying,
  onSimulateMockPayment,
  onPayViaMonobank,
}: PaymentModalProps) {
  if (!order) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl border border-[#1A1A1E]/15 bg-white p-6 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1E]">
            Оплата замовлення #{order.id.slice(0, 8)}
          </DialogTitle>
          <DialogDescription className="text-xs text-[#1A1A1E]/60">
            Слот заброньовано на 15 хвилин. Оберіть спосіб завершення оплати.
          </DialogDescription>
        </DialogHeader>

        {order.expiresAt && <CountdownTimer expiresAt={order.expiresAt} />}

        <div className="space-y-4 py-4">
          <div className="rounded-2xl bg-[#ECECEE]/50 border border-[#1A1A1E]/10 p-5 text-center tabular-nums">
            <span className="text-xs text-[#1A1A1E]/60 uppercase tracking-wider font-semibold">Сума до сплати:</span>
            <p className="text-3xl font-extrabold text-[#1A1A1E] mt-1">
              {formatPrice(payNowAmount)}
            </p>
            <p className="text-xs text-[#1A1A1E]/50 mt-1">
              Одержувач: ФОП хоста комплексу
            </p>
          </div>

          <Button
            onClick={onSimulateMockPayment}
            disabled={isPaying}
            variant="ochre"
            className="w-full justify-center gap-2 h-12 text-sm font-semibold active:scale-[0.98] shadow-xs cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {isPaying ? 'Обробка...' : 'Підтвердити тестову оплату (Тест Dev)'}
            </span>
          </Button>

          <Button
            variant="outline"
            onClick={onPayViaMonobank}
            className="w-full justify-center gap-2 border-[#1A1A1E]/15 h-12 text-sm font-semibold text-[#1A1A1E] hover:bg-[#ECECEE]/50"
          >
            <ExternalLink className="h-4 w-4" />
            <span>Перейти на сайт Monobank</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
