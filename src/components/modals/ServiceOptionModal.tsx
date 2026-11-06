'use client';

import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Loader2, Plus, Pencil, Tag, Layers, FileText } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { adminApi } from '@/lib/api/admin';
import { Service, ServiceOption } from '@/lib/types';

interface ExtendedServiceOption extends ServiceOption {
  maxQuantity?: number;
}

interface ServiceOptionModalProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  service?: Service | null;
  serviceId?: string;
  option?: ExtendedServiceOption | null;
  onSuccess?: () => void;
}

const PRESET_OPTIONS = [
  { name: '🌿 Заварка з гірських трав', price: '350' },
  { name: '🪵 В’язка сухих дубових дров', price: '250' },
  { name: '🧖‍♂️ Карпатський віник', price: '200' },
  { name: '🧺 Сніданок у кошику (на двох)', price: '500' },
  { name: '🩴 Комплект халатів та рушників', price: '200' },
];

export function ServiceOptionModal({
  isOpen,
  onOpenChange,
  onClose,
  service,
  serviceId,
  option,
  onSuccess,
}: ServiceOptionModalProps) {
  const isEditing = Boolean(option);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<string>('0');
  const [maxQuantity, setMaxQuantity] = useState<string>('');
  const [isRequired, setIsRequired] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const targetServiceId = serviceId || service?.id;

  useEffect(() => {
    if (isOpen) {
      if (option) {
        setName(option.name ?? '');
        setDescription(option.description ?? '');
        setPrice(option.price != null ? String(option.price) : '0');
        setMaxQuantity(option.maxQuantity != null ? String(option.maxQuantity) : '');
        setIsRequired(Boolean(option.isRequired));
      } else {
        setName('');
        setDescription('');
        setPrice('0');
        setMaxQuantity('');
        setIsRequired(false);
      }
    }
  }, [isOpen, option]);

  const handleOpenChange = (open: boolean) => {
    onOpenChange?.(open);
    if (!open) {
      onClose?.();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error('Вкажіть назву додаткової опції');
      return;
    }

    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      toast.error('Вкажіть коректну вартість (не менше 0)');
      return;
    }

    let parsedMaxQuantity: number | undefined = undefined;
    if (maxQuantity.trim() !== '') {
      parsedMaxQuantity = parseInt(maxQuantity, 10);
      if (isNaN(parsedMaxQuantity) || parsedMaxQuantity < 1) {
        toast.error('Максимальна кількість повинна бути більшою за 0');
        return;
      }
    }

    if (!isEditing && !targetServiceId) {
      toast.error('Послугу не обрано для прив’язки опції');
      return;
    }

    const payload: any = {
      name: trimmedName,
      price: parsedPrice,
      description: description.trim() || undefined,
      maxQuantity: parsedMaxQuantity,
      isRequired,
      isActive: true,
    };

    setIsSubmitting(true);
    try {
      if (isEditing && option) {
        await adminApi.updateServiceOption(option.id, payload);
        toast.success('Опцію успішно оновлено');
      } else if (targetServiceId) {
        const createFn =
          (adminApi as any).createServiceOption || adminApi.addServiceOption;
        await createFn.call(adminApi, targetServiceId, payload);
        toast.success('Додаткову опцію успішно створено');
      }

      onSuccess?.();
      handleOpenChange(false);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        err?.message ||
        'Не вдалося зберегти опцію послуги';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md sm:max-w-lg rounded-2xl border border-[#1A1A1E]/15 bg-white p-6 shadow-xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C09A18]/15 text-[#8F7210]">
              {isEditing ? <Pencil className="h-5 w-5" /> : <Tag className="h-5 w-5" />}
            </div>
            <div>
              <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1E]">
                {isEditing ? 'Редагувати опцію' : 'Нова додаткова опція'}
              </DialogTitle>
              <DialogDescription className="text-xs text-[#1A1A1E]/60">
                {service?.name ? `Для послуги: ${service.name}` : 'Налаштування параметрів опції'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {!isEditing && (
            <div className="space-y-1.5 pb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                Швидкий вибір додатка:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_OPTIONS.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => {
                      setName(p.name);
                      setPrice(p.price);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#F5F5F7] hover:bg-[#1A1A1E] text-[#1A1A1E] hover:text-[#C09A18] text-xs font-semibold border border-[#1A1A1E]/10 transition-colors cursor-pointer"
                  >
                    {p.name} ({p.price} ₴)
                  </button>
                ))}
              </div>
            </div>
          )}
          {/* Option Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
              Назва опції <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="напр., Карпатські трави + молоко, Дубовий віник"
                className="w-full rounded-xl border border-[#1A1A1E]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1A1E] placeholder:text-[#1A1A1E]/30 focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
              <FileText className="h-3.5 w-3.5 text-[#1A1A1E]/40" />
              Опис (необов&apos;язково)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Короткий опис чи склад додаткової послуги..."
              className="w-full resize-none rounded-xl border border-[#1A1A1E]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1A1E] placeholder:text-[#1A1A1E]/30 focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
            />
          </div>

          {/* Price & Max Quantity Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Price */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
                Ціна (₴) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-xl border border-[#1A1A1E]/15 bg-white px-3.5 py-2.5 pr-8 text-sm tabular-nums text-[#1A1A1E] placeholder:text-[#1A1A1E]/30 focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#1A1A1E]/40">
                  ₴
                </span>
              </div>
            </div>

            {/* Max Quantity */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
                <Layers className="h-3.5 w-3.5 text-[#1A1A1E]/40" />
                Ліміт (макс. шт.)
              </label>
              <input
                type="number"
                min="1"
                step="1"
                value={maxQuantity}
                onChange={(e) => setMaxQuantity(e.target.value)}
                placeholder="Без обмежень"
                className="w-full rounded-xl border border-[#1A1A1E]/15 bg-white px-3.5 py-2.5 text-sm tabular-nums text-[#1A1A1E] placeholder:text-[#1A1A1E]/30 focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 transition-all"
              />
            </div>
          </div>

          {/* Is Required Checkbox */}
          <div className="rounded-xl border border-[#1A1A1E]/15 bg-[#F5F5F7] p-3.5">
            <label className="flex cursor-pointer items-start gap-3 select-none">
              <input
                type="checkbox"
                checked={isRequired}
                onChange={(e) => setIsRequired(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#1A1A1E]/20 text-[#C09A18] accent-[#C09A18] focus:ring-[#C09A18]"
              />
              <div className="space-y-0.5">
                <span className="text-sm font-bold text-[#1A1A1E]">
                  Обов&apos;язкова опція
                </span>
                <p className="text-xs text-[#1A1A1E]/60">
                  Автоматично додаватиметься до замовлення цієї послуги за замовчуванням
                </p>
              </div>
            </label>
          </div>

          <DialogFooter className="pt-2 sm:space-x-2">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleOpenChange(false)}
              className="inline-flex h-10 items-center justify-center rounded-xl border border-[#1A1A1E]/15 bg-white px-4 text-sm font-semibold text-[#1A1A1E] transition-colors hover:bg-[#ECECEE]/50 disabled:pointer-events-none disabled:opacity-50"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#C09A18] hover:bg-[#A88512] px-5 text-sm font-semibold text-[#1A1A1E] shadow-xs active:scale-[0.98] transition-all disabled:pointer-events-none disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#1A1A1E]" />
                  Збереження...
                </>
              ) : isEditing ? (
                <>
                  <Pencil className="h-4 w-4" />
                  Оновити опцію
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" />
                  Додати опцію
                </>
              )}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
