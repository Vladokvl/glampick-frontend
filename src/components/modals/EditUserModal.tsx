'use client';

import React, { useState, useEffect } from 'react';
import { User, UserRole, SubscriptionTier } from '@/lib/types';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { CreditCard, User as UserIcon } from 'lucide-react';

interface EditUserModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
  onSave: (
    userId: string,
    data: { role?: UserRole; subscriptionTier?: SubscriptionTier }
  ) => Promise<void>;
}

export function EditUserModal({
  isOpen,
  onOpenChange,
  user,
  onSave,
}: EditUserModalProps) {
  const [role, setRole] = useState<UserRole>('HOST');
  const [tier, setTier] = useState<SubscriptionTier>('FREE');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setRole(user.role);
      setTier(user.subscriptionTier);
    }
  }, [user]);

  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSave(user.id, { role, subscriptionTier: tier });
      onOpenChange(false);
    } catch (err) {
      console.warn('Failed to update user', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <UserIcon className="h-5 w-5 text-indigo-600" />
            Керування користувачем
          </DialogTitle>
          <DialogDescription>
            Зміна ролі та тарифного плану для {user.name} ({user.email})
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
          {/* Role selector */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-800">
              Системна роль
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['HOST', 'SUPER_ADMIN', 'GUEST'] as UserRole[]).map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setRole(r)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                    role === r
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {r === 'SUPER_ADMIN' ? 'Admin' : r === 'HOST' ? 'Host' : 'Guest'}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500">
              {role === 'SUPER_ADMIN' && 'Повний доступ до платформи, білінгу та всіх користувачів.'}
              {role === 'HOST' && 'Доступ до кабінету хоста, управління котеджами та замовленнями.'}
              {role === 'GUEST' && 'Звичайний гість для перегляду та бронювання.'}
            </p>
          </div>

          {/* Subscription Tier */}
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-800 flex items-center gap-1.5">
              <CreditCard className="h-4 w-4 text-indigo-600" />
              Тарифний план SaaS
            </label>
            <div className="space-y-2">
              {[
                { tier: 'FREE', name: 'FREE (Базовий)', desc: '1 котедж, базова аналітика' },
                { tier: 'STANDARD', name: 'STANDARD (800 ₴/міс)', desc: 'До 5 котеджів, модуль послуг, чан/сауна' },
                { tier: 'EXTENDED', name: 'EXTENDED (2000 ₴/міс)', desc: 'Необмежено, пріоритет, кастомні опції' },
              ].map((item) => (
                <label
                  key={item.tier}
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                    tier === item.tier
                      ? 'border-indigo-600 bg-indigo-50/50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="subscriptionTier"
                    value={item.tier}
                    checked={tier === item.tier}
                    onChange={() => setTier(item.tier as SubscriptionTier)}
                    className="mt-1 text-indigo-600"
                  />
                  <div>
                    <span className="text-sm font-semibold text-slate-900 block">
                      {item.name}
                    </span>
                    <span className="text-xs text-slate-500">{item.desc}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Скасувати
            </Button>
            <Button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Збереження...' : 'Зберегти зміни'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
