'use client';

import React from 'react';
import { CheckCircle2, ExternalLink, CreditCard, Sparkles } from 'lucide-react';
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
  onPayViaWayForPay?: () => void;
  onPayViaMonobank?: () => void;
}

export function PaymentModal({
  isOpen,
  onOpenChange,
  order,
  payNowAmount,
  isPaying,
  onSimulateMockPayment,
  onPayViaWayForPay,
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

        <div className="space-y-4 py-3">
          <div className="rounded-2xl bg-[#ECECEE]/50 border border-[#1A1A1E]/10 p-4 text-center tabular-nums">
            <span className="text-xs text-[#1A1A1E]/60 uppercase tracking-wider font-semibold">Сума до сплати:</span>
            <p className="text-3xl font-extrabold text-[#1A1A1E] mt-1">
              {formatPrice(payNowAmount)}
            </p>
            <p className="text-xs text-[#1A1A1E]/50 mt-1">
              Одержувач: ФОП хоста комплексу
            </p>
          </div>

          {/* Варіант 1: Справжня платіжна сторінка WayForPay без ФОПу */}
          {onPayViaWayForPay && (
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-50/50 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-900 flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
                  Онлайн-еквайринг WayForPay
                </span>
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-emerald-200/60 text-emerald-800">
                  Демо-режим
                </span>
              </div>
              <p className="text-[11px] text-emerald-800/80 leading-relaxed">
                Повноцінне вікно оплати карткою. Тестова картка:{' '}
                <code className="font-mono bg-white/80 px-1.5 py-0.5 rounded text-emerald-950 font-bold">
                  4111 1111 1111 1111
                </code>
              </p>
              <Button
                onClick={onPayViaWayForPay}
                disabled={isPaying}
                variant="ochre"
                className="w-full justify-center gap-2 h-11 text-sm font-semibold active:scale-[0.98] shadow-xs cursor-pointer"
              >
                <CreditCard className="h-4 w-4" />
                <span>
                  {isPaying ? 'Відкриваємо WayForPay...' : 'Перейти до оплати WayForPay'}
                </span>
              </Button>
            </div>
          )}

          {/* Варіант 2: Миттєва симуляція в 1 клік */}
          <Button
            onClick={onSimulateMockPayment}
            disabled={isPaying}
            variant="outline"
            className="w-full justify-center gap-2 h-11 text-xs font-semibold border-[#1A1A1E]/15 text-[#1A1A1E] hover:bg-[#ECECEE]/50 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            <span>
              {isPaying ? 'Обробка...' : 'Підтвердити оплату в 1 клік (Миттєвий тест)'}
            </span>
          </Button>

          {/* Варіант 3: Монобанк еквайринг */}
          {onPayViaMonobank && (
            <Button
              variant="ghost"
              onClick={onPayViaMonobank}
              className="w-full justify-center gap-2 h-9 text-xs font-medium text-[#1A1A1E]/70 hover:text-[#1A1A1E] hover:bg-[#ECECEE]/30"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Оплатити через Monobank (потрібен токен ФОПу)</span>
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
