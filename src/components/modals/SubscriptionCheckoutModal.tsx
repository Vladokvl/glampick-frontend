'use client';

import React from 'react';
import { CreditCard, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { formatPrice } from '@/lib/utils';
import { CheckoutSubscriptionResponse } from '@/lib/api/subscriptions';

interface SubscriptionCheckoutModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  checkoutData: CheckoutSubscriptionResponse | null;
  isProcessing: boolean;
  onSimulateMockPayment: () => void;
}

export function SubscriptionCheckoutModal({
  isOpen,
  onOpenChange,
  checkoutData,
  isProcessing,
  onSimulateMockPayment,
}: SubscriptionCheckoutModalProps) {
  if (!checkoutData) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl border border-[#1A1A1E]/15 bg-white p-6 shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1E]">
            Оплата підписки GlamPick
          </DialogTitle>
          <DialogDescription className="text-xs text-[#1A1A1E]/60">
            Тариф <strong className="text-[#1A1A1E]">{checkoutData.tier}</strong> на{' '}
            <strong className="text-[#1A1A1E]">{checkoutData.periodMonths} міс.</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="rounded-2xl bg-[#ECECEE]/50 p-5 text-center border border-[#1A1A1E]/10">
            <span className="text-xs text-[#1A1A1E]/60 uppercase font-semibold tracking-wider">
              Сума до сплати
            </span>
            <p className="text-3xl font-extrabold text-[#1A1A1E] mt-1 tabular-nums">
              {formatPrice(checkoutData.amount)}
            </p>
            <p className="text-xs text-[#1A1A1E]/50 mt-1">
              Одержувач: ТОВ «ГлемПік Україна»
            </p>
          </div>

          <Button
            onClick={onSimulateMockPayment}
            disabled={isProcessing}
            variant="ochre"
            className="w-full justify-center gap-2 h-12 text-sm font-semibold active:scale-[0.98] shadow-xs cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>
              {isProcessing
                ? 'Обробка платежу...'
                : 'Підтвердити тестову оплату (Mock Success)'}
            </span>
          </Button>

          <Button
            variant="outline"
            onClick={() => {
              toast.info(
                'У бойовому режимі виконується перехід на захищений платіжний шлюз Monobank Acquiring.'
              );
            }}
            className="w-full justify-center gap-2 border-[#1A1A1E]/15 h-12 text-sm font-semibold text-[#1A1A1E] hover:bg-[#ECECEE]/50"
          >
            <CreditCard className="h-4 w-4 text-[#C09A18]" />
            <span>Оплатити карткою онлайн (Monobank)</span>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
export default SubscriptionCheckoutModal;
