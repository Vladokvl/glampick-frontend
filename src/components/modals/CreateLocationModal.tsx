'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Location, CreateLocationDto } from '@/lib/types';
import { adminApi } from '@/lib/api/admin';
import { useHostLocationStore } from '@/stores/hostLocationStore';
import { toast } from 'sonner';
import {
  Loader2,
  Plus,
  Trash2,
  Image as ImageIcon,
  MapPin,
  Building,
  Phone,
  Clock,
  Percent,
  Upload,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UploadImagesModal } from './UploadImagesModal';

const WORK_HOURS = Array.from({ length: 17 }, (_, i) => i + 7); // 07:00 .. 23:00

interface CreateLocationModalProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  onSuccess?: (location: Location) => any;
}

interface FormState {
  name: string;
  city: string;
  address: string;
  phone: string;
  description: string;
  workStartHour: number;
  workEndHour: number;
  allowManualBooking: boolean;
  allowDeposit: boolean;
  depositPercent: number;
  images: string[];
}

const initialFormState: FormState = {
  name: '',
  city: '',
  address: '',
  phone: '',
  description: '',
  workStartHour: 9,
  workEndHour: 22,
  allowManualBooking: true,
  allowDeposit: true,
  depositPercent: 30,
  images: [],
};

export function CreateLocationModal({
  isOpen,
  onOpenChange,
  onClose,
  onSuccess,
}: CreateLocationModalProps) {
  const [formData, setFormData] = useState<FormState>(initialFormState);
  const [newImageUrl, setNewImageUrl] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetForm = () => {
    setFormData(initialFormState);
    setNewImageUrl('');
  };

  const handleModalClose = (open: boolean) => {
    if (!open && !isSubmitting) {
      resetForm();
      onClose?.();
    }
    onOpenChange?.(open);
  };

  const handleAddImage = () => {
    const trimmedUrl = newImageUrl.trim();
    if (!trimmedUrl) return;

    try {
      new URL(trimmedUrl);
    } catch {
      toast.error('Будь ласка, введіть коректну URL-адресу зображення');
      return;
    }

    if (formData.images.includes(trimmedUrl)) {
      toast.error('Це зображення вже додано');
      return;
    }

    setFormData((prev) => ({
      ...prev,
      images: [...prev.images, trimmedUrl],
    }));
    setNewImageUrl('');
  };

  const handleSetMainImage = (indexToPromote: number) => {
    if (indexToPromote <= 0) return;
    setFormData((prev) => {
      const next = [...prev.images];
      const [promoted] = next.splice(indexToPromote, 1);
      next.unshift(promoted);
      return { ...prev, images: next };
    });
    toast.success('Головне фото (обкладинку) змінено');
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, index) => index !== indexToRemove),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Вкажіть назву локації');
      return;
    }

    if (!formData.city.trim()) {
      toast.error('Вкажіть місто або населений пункт');
      return;
    }

    if (formData.workStartHour < 0 || formData.workStartHour > 23) {
      toast.error('Початок роботи має бути від 0 до 23 годин');
      return;
    }

    if (formData.workEndHour < 0 || formData.workEndHour > 23) {
      toast.error('Кінець роботи має бути від 0 до 23 годин');
      return;
    }

    if (formData.workStartHour >= formData.workEndHour) {
      toast.error('Час початку роботи має бути раніше ніж час завершення');
      return;
    }

    if (
      formData.allowDeposit &&
      (formData.depositPercent <= 0 || formData.depositPercent > 100)
    ) {
      toast.error('Відсоток передоплати має бути від 1 до 100%');
      return;
    }

    const finalImages = [...formData.images];
    if (newImageUrl.trim()) {
      const pendingUrl = newImageUrl.trim();
      if (!finalImages.includes(pendingUrl)) {
        finalImages.push(pendingUrl);
      }
    }

    const payload: CreateLocationDto = {
      name: formData.name.trim(),
      city: formData.city.trim(),
      address: formData.address.trim() || undefined,
      phone: formData.phone.trim() || undefined,
      description: formData.description.trim() || undefined,
      workStartHour: Number(formData.workStartHour),
      workEndHour: Number(formData.workEndHour),
      allowManualBooking: formData.allowManualBooking,
      allowDeposit: formData.allowDeposit,
      depositPercent: formData.allowDeposit ? Number(formData.depositPercent) : undefined,
      images: finalImages,
      isPublished: true,
    };

    setIsSubmitting(true);
    try {
      const createdLocation = await adminApi.createLocation(payload);
      toast.success('Локацію успішно створено!');
      useHostLocationStore.getState().setActiveLocationId(createdLocation.id);
      onSuccess?.(createdLocation);
      handleModalClose(false);
    } catch (err: any) {
      const errorMsg =
        err?.response?.data?.message ||
        err?.message ||
        'Помилка створення локації. Спробуйте пізніше.';
      toast.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleModalClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto overscroll-contain sm:max-w-2xl rounded-2xl border border-[#1A1A1E]/10 bg-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2.5 text-xl font-bold text-[#1A1A1E]">
            <Building className="h-5 w-5 text-[#C09A18]" />
            <span>Створити новий комплекс</span>
          </DialogTitle>
          <DialogDescription className="text-stone-500">
            Заповніть інформацію про вашу базу відпочинку, котеджі чи заміський комплекс, робочі години та умови бронювання.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-2">
          {/* Основні дані */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Основна інформація
            </h3>

            <div>
              <label
                htmlFor="name"
                className="block text-xs font-semibold text-stone-700"
              >
                Назва комплексу / бази відпочинку <span className="text-rose-500">*</span>
              </label>
              <input
                id="name"
                type="text"
                required
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="наприклад: Лісова Резиденція або Садиба «Карпатський Затишок»"
                className="mt-1.5 block w-full rounded-xl border border-[#1A1A1E]/15 px-3.5 py-2.5 text-sm text-[#1A1A1E] shadow-2xs transition placeholder:text-stone-400 focus:border-[#C09A18] focus:outline-hidden focus:ring-2 focus:ring-[#C09A18]/25"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="city"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Місто / Регіон <span className="text-rose-500">*</span>
                </label>
                <div className="relative mt-1.5">
                  <MapPin className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#C09A18]" />
                  <input
                    id="city"
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    placeholder="Яремче"
                    className="block w-full rounded-xl border border-[#1A1A1E]/15 py-2.5 pl-9.5 pr-3 text-sm text-[#1A1A1E] shadow-2xs transition placeholder:text-stone-400 focus:border-[#C09A18] focus:outline-hidden focus:ring-2 focus:ring-[#C09A18]/25"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Контактний телефон
                </label>
                <div className="relative mt-1.5">
                  <Phone className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#C09A18]" />
                  <input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="+380 (99) 000-00-00"
                    className="block w-full rounded-xl border border-[#1A1A1E]/15 py-2.5 pl-9.5 pr-3 text-sm text-[#1A1A1E] shadow-2xs transition placeholder:text-stone-400 focus:border-[#C09A18] focus:outline-hidden focus:ring-2 focus:ring-[#C09A18]/25 tabular-nums"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="address"
                className="block text-xs font-semibold text-stone-700"
              >
                Повна адреса
              </label>
              <input
                id="address"
                type="text"
                value={formData.address}
                onChange={(e) =>
                  setFormData({ ...formData, address: e.target.value })
                }
                placeholder="вул. Свободи, 15"
                className="mt-1.5 block w-full rounded-xl border border-[#1A1A1E]/15 px-3.5 py-2.5 text-sm text-[#1A1A1E] shadow-2xs transition placeholder:text-stone-400 focus:border-[#C09A18] focus:outline-hidden focus:ring-2 focus:ring-[#C09A18]/25"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-xs font-semibold text-stone-700"
              >
                Опис локації
              </label>
              <textarea
                id="description"
                rows={3}
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Розкажіть про особливості, природу навколо, атмосферу та краєвиди..."
                className="mt-1.5 block w-full rounded-xl border border-[#1A1A1E]/15 px-3.5 py-2.5 text-sm text-[#1A1A1E] shadow-2xs transition placeholder:text-stone-400 focus:border-[#C09A18] focus:outline-hidden focus:ring-2 focus:ring-[#C09A18]/25 leading-relaxed"
              />
            </div>
          </div>

          {/* Робочий час та бронювання */}
          <div className="space-y-4 pt-4 border-t border-[#1A1A1E]/10">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Графік та правила оплати
            </h3>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="workStartHour"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Початок роботи (прийом гостей / послуг)
                </label>
                <div className="relative mt-1.5">
                  <Clock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#C09A18]" />
                  <select
                    id="workStartHour"
                    value={formData.workStartHour}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        workStartHour: parseInt(e.target.value, 10) || 7,
                      })
                    }
                    className="block w-full rounded-xl border border-[#1A1A1E]/15 bg-white py-2.5 pl-9.5 pr-3 text-sm text-[#1A1A1E] shadow-2xs tabular-nums font-bold focus:border-[#C09A18] focus:outline-hidden focus:ring-2 focus:ring-[#C09A18]/25 cursor-pointer"
                  >
                    {WORK_HOURS.map((h) => (
                      <option key={h} value={h}>
                        {String(h).padStart(2, '0')}:00
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="workEndHour"
                  className="block text-xs font-semibold text-stone-700"
                >
                  Завершення роботи
                </label>
                <div className="relative mt-1.5">
                  <Clock className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#C09A18]" />
                  <select
                    id="workEndHour"
                    value={formData.workEndHour}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        workEndHour: parseInt(e.target.value, 10) || 22,
                      })
                    }
                    className="block w-full rounded-xl border border-[#1A1A1E]/15 bg-white py-2.5 pl-9.5 pr-3 text-sm text-[#1A1A1E] shadow-2xs tabular-nums font-bold focus:border-[#C09A18] focus:outline-hidden focus:ring-2 focus:ring-[#C09A18]/25 cursor-pointer"
                  >
                    {WORK_HOURS.map((h) => (
                      <option key={h} value={h}>
                        {String(h).padStart(2, '0')}:00
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl bg-[#F5F5F7] p-4 border border-[#1A1A1E]/10">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formData.allowManualBooking}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      allowManualBooking: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded-sm border-stone-300 accent-[#C09A18] focus:ring-[#C09A18]"
                />
                <div>
                  <span className="text-sm font-bold text-[#1A1A1E]">
                    Дозволити ручне підтвердження
                  </span>
                  <p className="text-xs text-stone-500">
                    Бронювання може надходити на розгляд адміністратора до оплати
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={formData.allowDeposit}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      allowDeposit: e.target.checked,
                    })
                  }
                  className="h-4 w-4 rounded-sm border-stone-300 accent-[#C09A18] focus:ring-[#C09A18]"
                />
                <div>
                  <span className="text-sm font-bold text-[#1A1A1E]">
                    Дозволити часткову передоплату (депозит)
                  </span>
                  <p className="text-xs text-stone-500">
                    Гість сплачує частину вартості, а залишок — при заїзді
                  </p>
                </div>
              </label>

              {formData.allowDeposit && (
                <div className="pt-2 pl-7">
                  <label
                    htmlFor="depositPercent"
                    className="block text-xs font-semibold text-stone-700"
                  >
                    Відсоток депозиту (%)
                  </label>
                  <div className="relative mt-1 max-w-[140px]">
                    <Percent className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-stone-400" />
                    <input
                      id="depositPercent"
                      type="number"
                      min={1}
                      max={100}
                      value={formData.depositPercent}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          depositPercent: parseInt(e.target.value, 10) || 0,
                        })
                      }
                      className="block w-full rounded-xl border border-[#1A1A1E]/15 py-1.5 pl-8 pr-2.5 text-sm text-[#1A1A1E] font-bold tabular-nums shadow-2xs focus:border-[#C09A18] focus:outline-hidden focus:ring-2 focus:ring-[#C09A18]/25"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Фотографії локації */}
          <div className="space-y-3 pt-4 border-t border-[#1A1A1E]/10">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                  Фотографії комплексу
                </h3>
                <p className="text-[11px] text-stone-400">
                  Перше фото стане головною обкладинкою на вітрині
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsUploadModalOpen(true)}
                className="rounded-xl border-[#1A1A1E]/15 gap-1.5 text-xs"
              >
                <Upload className="h-3.5 w-3.5 text-[#C09A18]" />
                <span>Завантажити файли</span>
              </Button>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <ImageIcon className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-stone-400" />
                <input
                  type="url"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddImage();
                    }
                  }}
                  placeholder="Або вставте посилання на фото (https://...)"
                  className="block w-full rounded-xl border border-[#1A1A1E]/15 py-2.5 pl-9.5 pr-3 text-sm text-[#1A1A1E] shadow-2xs transition placeholder:text-stone-400 focus:border-[#C09A18] focus:outline-hidden focus:ring-2 focus:ring-[#C09A18]/25"
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={handleAddImage}
                className="rounded-xl"
              >
                <Plus className="h-4 w-4" />
                <span>Додати</span>
              </Button>
            </div>

            {formData.images.length > 0 && (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 pt-2">
                {formData.images.map((img, idx) => (
                  <div
                    key={`${img}-${idx}`}
                    className="group relative h-28 overflow-hidden rounded-xl border border-[#1A1A1E]/10 bg-stone-50 shadow-2xs"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img}
                      alt={`Location preview ${idx + 1}`}
                      className="h-full w-full object-cover transition group-hover:scale-105"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          'https://placehold.co/400x300?text=Невірне+фото';
                      }}
                    />
                    {idx === 0 ? (
                      <span className="absolute left-1.5 top-1.5 rounded-md bg-[#1A1A1E]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C09A18]">
                        Головна
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleSetMainImage(idx)}
                        className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-lg bg-[#1A1A1E]/85 px-2 py-1 text-[10px] font-semibold text-white opacity-0 transition group-hover:opacity-100 hover:bg-[#C09A18] hover:text-[#1A1A1E] cursor-pointer"
                        title="Зробити головним фото"
                      >
                        <Star className="h-3 w-3" />
                        <span>Зробити головним</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute right-1.5 top-1.5 rounded-lg bg-black/60 p-1.5 text-white opacity-0 transition group-hover:opacity-100 hover:bg-rose-600 cursor-pointer"
                      title="Видалити зображення"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-2 pt-4 border-t border-[#1A1A1E]/10">
            <Button
              type="button"
              disabled={isSubmitting}
              variant="outline"
              onClick={() => handleModalClose(false)}
              className="rounded-xl border-[#1A1A1E]/15"
            >
              Скасувати
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              variant="ochre"
              className="rounded-xl font-bold"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Створення...</span>
                </>
              ) : (
                'Створити комплекс'
              )}
            </Button>
          </DialogFooter>
        </form>

        <UploadImagesModal
          isOpen={isUploadModalOpen}
          onClose={() => setIsUploadModalOpen(false)}
          folder="locations"
          onUploaded={(urls) => {
            setFormData((prev) => ({
              ...prev,
              images: [...prev.images, ...urls],
            }));
          }}
        />
      </DialogContent>
    </Dialog>
  );
}

export default CreateLocationModal;
