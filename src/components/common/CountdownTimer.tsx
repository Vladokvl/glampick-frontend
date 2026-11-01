'use client';

import React from 'react';
import { Clock, AlertTriangle } from 'lucide-react';
import { useCountdown } from '@/hooks/useCountdown';

interface CountdownTimerProps {
  expiresAt: string;
  onExpire?: () => void;
}

export function CountdownTimer({ expiresAt, onExpire }: CountdownTimerProps) {
  const { formatted, isExpired, timeLeft } = useCountdown(expiresAt);

  React.useEffect(() => {
    if (isExpired && onExpire) {
      onExpire();
    }
  }, [isExpired, onExpire]);

  if (isExpired) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
        <AlertTriangle className="h-4 w-4 shrink-0 text-red-600" />
        <span>Час на оплату вичерпано. Обрані дати розблоковано.</span>
      </div>
    );
  }

  const isCritical = timeLeft < 180; // менше 3 хв

  return (
    <div
      className={`flex items-center justify-between rounded-xl border p-3 text-xs transition-colors ${
        isCritical
          ? 'border-amber-300 bg-amber-50 text-amber-900 animate-pulse'
          : 'border-emerald-200 bg-emerald-50 text-emerald-900'
      }`}
    >
      <div className="flex items-center gap-2">
        <Clock className={`h-4 w-4 ${isCritical ? 'text-amber-700' : 'text-emerald-700'}`} />
        <span>Слот зарезервовано за вами. Завершіть оплату протягом:</span>
      </div>
      <span className="font-mono text-sm font-bold tracking-wider">{formatted}</span>
    </div>
  );
}
