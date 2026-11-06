'use client';

import React, { useState, useEffect } from 'react';
import {
  Building2,
  MapPin,
  Phone,
  Clock,
  CreditCard,
  Plus,
  Trash2,
  Image as ImageIcon,
  Save,
  Loader2,
  ShieldCheck,
  CheckCircle2,
  Info,
  Star,
  Eye,
  EyeOff,
} from 'lucide-react';
import { toast } from 'sonner';
import { useHostLocation } from '@/hooks/useHostLocation';
import { adminApi } from '@/lib/api/admin';
import { UploadImagesModal } from '@/components/modals/UploadImagesModal';
import { CreateLocationModal } from '@/components/modals/CreateLocationModal';
import { UpdateLocationDto } from '@/lib/types';
import { Button } from '@/components/ui/button';

const WORK_HOURS = Array.from({ length: 17 }, (_, i) => i + 7); // 07:00 .. 23:00

export default function HostLocationPage() {
  const {
    activeLocation: location,
    activeLocationId: locationId,
    refetchLocations,
    isLoading,
    hasLocations,
  } = useHostLocation();

  const [isSaving, setIsSaving] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    address: '',
    phone: '',
    description: '',
    isPublished: true,
    workStartHour: 9,
    workEndHour: 21,
    allowOnlineBooking: true,
    allowManualBooking: false,
    allowDeposit: false,
    depositPercent: 30,
    images: [] as string[],
  });

  // Sync state when location loads or switches
  useEffect(() => {
    if (location) {
      setFormData({
        name: location.name || '',
        city: location.city || '',
        address: location.address || '',
        phone: location.phone || '',
        description: location.description || '',
        isPublished: location.isPublished ?? true,
        workStartHour: location.workStartHour ?? 9,
        workEndHour: location.workEndHour ?? 21,
        allowOnlineBooking: location.allowOnlineBooking ?? true,
        allowManualBooking: Boolean(location.allowManualBooking),
        allowDeposit: Boolean(location.allowDeposit),
        depositPercent: location.depositPercent ?? 30,
        images: Array.isArray(location.images) ? [...location.images] : [],
      });
    }
  }, [location]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    if (type === 'number' || name === 'workStartHour' || name === 'workEndHour') {
      setFormData((prev) => ({ ...prev, [name]: Number(value) }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleToggleChange = (
    name: 'allowOnlineBooking' | 'allowManualBooking' | 'allowDeposit' | 'isPublished'
  ) => {
    setFormData((prev) => ({ ...prev, [name]: !prev[name] }));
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
      images: prev.images.filter((_, idx) => idx !== indexToRemove),
    }));
  };

  const handleUploadedImages = (urls: string[]) => {
    if (urls && urls.length > 0) {
      setFormData((prev) => ({
        ...prev,
        images: [...prev.images, ...urls],
      }));
      toast.success(`Завантажено фото: ${urls.length}`);
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!locationId) {
      toast.error('Не вибрано активний комплекс');
      return;
    }
    if (!formData.name.trim()) {
      toast.error('Введіть назву комплексу');
      return;
    }
    if (formData.workStartHour < 0 || formData.workStartHour > 23) {
      toast.error('Година початку роботи повинна бути в діапазоні 0–23');
      return;
    }
    if (formData.workEndHour < 0 || formData.workEndHour > 23) {
      toast.error('Година завершення роботи повинна бути в діапазоні 0–23');
      return;
    }
    if (formData.workStartHour >= formData.workEndHour) {
      toast.error('Година відкриття повинна бути раніше години закриття');
      return;
    }
    if (formData.allowDeposit) {
      if (formData.depositPercent < 10 || formData.depositPercent > 100) {
        toast.error('Відсоток передоплати має бути від 10% до 100%');
        return;
      }
    }

    try {
      setIsSaving(true);
      const updateDto: UpdateLocationDto = {
        name: formData.name.trim(),
        city: formData.city.trim(),
        address: formData.address.trim(),
        phone: formData.phone.trim(),
        description: formData.description.trim(),
        isPublished: formData.isPublished,
        workStartHour: formData.workStartHour,
        workEndHour: formData.workEndHour,
        allowOnlineBooking: formData.allowOnlineBooking,
        allowManualBooking: formData.allowManualBooking,
        allowDeposit: formData.allowDeposit,
        depositPercent: formData.depositPercent,
        images: formData.images,
      };

      await adminApi.updateLocation(locationId, updateDto);
      await refetchLocations();
      toast.success('Профіль комплексу оновлено');
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          'Помилка збереження налаштувань комплексу'
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-8 h-8 animate-spin text-[#C09A18]" />
        <p className="text-stone-500 text-sm font-medium">Завантаження даних комплексу...</p>
      </div>
    );
  }

  if (!hasLocations && !isLoading) {
    return (
      <div className="max-w-xl mx-auto my-16 text-center bg-white border border-[#1A1A1E]/10 rounded-2xl p-8 shadow-xs">
        <div className="w-14 h-14 bg-[#1A1A1E] text-[#C09A18] rounded-2xl flex items-center justify-center mx-auto mb-4">
          <Building2 className="w-7 h-7" />
        </div>
        <h2 className="text-xl font-bold text-[#1A1A1E] mb-2">
          У вас ще немає створених комплексів
        </h2>
        <p className="text-stone-600 text-sm mb-6 leading-relaxed">
          Створіть свій перший відпочинковий комплекс, щоб налаштувати локації, будиночки та чани.
        </p>
        <Button
          onClick={() => setIsCreateModalOpen(true)}
          variant="ochre"
          className="rounded-xl px-5 py-2.5"
        >
          <Plus className="w-4 h-4" />
          <span>Створити комплекс</span>
        </Button>
        <CreateLocationModal
          isOpen={isCreateModalOpen}
          onOpenChange={setIsCreateModalOpen}
          onSuccess={() => refetchLocations()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-16 max-w-6xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1A1A1E]/10 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1A1E]">
              Налаштування комплексу
            </h1>
            {formData.isPublished ? (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-[#C09A18]/15 text-[#8F7210] border border-[#C09A18]/30">
                <CheckCircle2 className="w-3.5 h-3.5" /> Опубліковано на вітрині
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-stone-200 text-stone-700 border border-stone-300">
                <EyeOff className="w-3.5 h-3.5" /> Приховано (чернетка)
              </span>
            )}
          </div>
          <p className="text-sm text-stone-600 mt-1">
            Керування контактними даними, правилами бронювання та фотографіями бази відпочинку
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsCreateModalOpen(true)}
            className="rounded-xl border-[#1A1A1E]/15"
          >
            <Plus className="w-4 h-4 text-[#C09A18]" />
            <span>Додати комплекс</span>
          </Button>
          <Button
            type="button"
            variant="ochre"
            onClick={() => handleSave()}
            disabled={isSaving}
            className="rounded-xl"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{isSaving ? 'Збереження...' : 'Зберегти зміни'}</span>
          </Button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* 1. Editable Complex Profile Card */}
        <div className="bg-white rounded-2xl border border-[#1A1A1E]/10 p-6 md:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1A1A1E]/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#1A1A1E] text-[#C09A18] flex items-center justify-center">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#1A1A1E]">
                  Основна інформація
                </h2>
                <p className="text-xs text-stone-500">
                  Ці дані відображаються гостям у каталозі, шапці комплексу та підтвердженнях бронювань
                </p>
              </div>
            </div>

            {/* Publication Status Toggle */}
            <div className="flex items-center justify-between sm:justify-end gap-3 bg-[#F5F5F7] px-4 py-2.5 rounded-xl border border-[#1A1A1E]/10">
              <div className="flex items-center gap-2">
                {formData.isPublished ? (
                  <Eye className="w-4 h-4 text-[#C09A18]" />
                ) : (
                  <EyeOff className="w-4 h-4 text-stone-400" />
                )}
                <div className="text-xs">
                  <span className="font-bold text-[#1A1A1E] block">
                    {formData.isPublished ? 'Опубліковано на вітрині' : 'Приховано (чернетка)'}
                  </span>
                  <span className="text-[11px] text-stone-500">
                    {formData.isPublished ? 'Комплекс відкритий для бронювання' : 'Не відображається в каталозі'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={formData.isPublished}
                onClick={() => handleToggleChange('isPublished')}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#C09A18]/30 ${
                  formData.isPublished ? 'bg-[#C09A18]' : 'bg-stone-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    formData.isPublished ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <label
                htmlFor="name"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
              >
                Назва відпочинкового комплексу / бази відпочинку *
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleInputChange}
                placeholder="напр., Заміський комплекс «Лісова Тиша» або Садиба «Карпати»"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/25 outline-none transition text-sm text-[#1A1A1E] bg-white placeholder:text-stone-400 font-medium"
              />
            </div>

            <div>
              <label
                htmlFor="city"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
              >
                Населений пункт / Місто
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-[#C09A18] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="city"
                  name="city"
                  type="text"
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="напр., Яремче, Івано-Франківська обл."
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/25 outline-none transition text-sm text-[#1A1A1E] bg-white placeholder:text-stone-400"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
              >
                Контактний телефон
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#C09A18] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="phone"
                  name="phone"
                  type="text"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="+380 (97) 000-00-00"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/25 outline-none transition text-sm text-[#1A1A1E] bg-white placeholder:text-stone-400 tabular-nums"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="address"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
              >
                Точна адреса або координати
              </label>
              <input
                id="address"
                name="address"
                type="text"
                value={formData.address}
                onChange={handleInputChange}
                placeholder="вул. Свободи, 42 або GPS-орієнтир"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/25 outline-none transition text-sm text-[#1A1A1E] bg-white placeholder:text-stone-400"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="description"
                className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5"
              >
                Опис комплексу
              </label>
              <textarea
                id="description"
                name="description"
                rows={4}
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Розкажіть про особливості вашої бази відпочинку, котеджі, територію, природу навколо та зручності для гостей..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/25 outline-none transition text-sm text-[#1A1A1E] bg-white placeholder:text-stone-400 leading-relaxed"
              />
            </div>
          </div>
        </div>

        {/* 2. Operating Hours & Booking Rules Card */}
        <div className="bg-white rounded-2xl border border-[#1A1A1E]/10 p-6 md:p-8 shadow-xs space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-[#1A1A1E]/10">
            <div className="w-10 h-10 rounded-xl bg-[#1A1A1E] text-[#C09A18] flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#1A1A1E]">
                Години роботи та умови бронювання
              </h2>
              <p className="text-xs text-stone-500">
                Встановлення робочого часу для погодинних сервісів та політики оплат
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Operating hours */}
            <div className="space-y-4 bg-[#F5F5F7] p-5 rounded-2xl border border-[#1A1A1E]/10">
              <div className="flex items-center gap-2 text-[#1A1A1E] font-semibold text-sm">
                <Clock className="w-4 h-4 text-[#C09A18]" />
                <span>Робочий діапазон комплексу</span>
              </div>
              <p className="text-xs text-stone-500 leading-relaxed">
                Визначає доступні слоти для бронювання чанів, лазень, альтанок та інших погодинних послуг.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label
                    htmlFor="workStartHour"
                    className="block text-xs font-semibold text-stone-600 mb-1"
                  >
                    Початок роботи
                  </label>
                  <select
                    id="workStartHour"
                    name="workStartHour"
                    value={formData.workStartHour}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 rounded-xl border border-[#1A1A1E]/15 focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/25 outline-none transition text-sm text-[#1A1A1E] bg-white tabular-nums font-bold cursor-pointer"
                  >
                    {WORK_HOURS.map((h) => (
                      <option key={h} value={h}>
                        {String(h).padStart(2, '0')}:00
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="workEndHour"
                    className="block text-xs font-semibold text-stone-600 mb-1"
                  >
                    Кінець роботи
                  </label>
                  <select
                    id="workEndHour"
                    name="workEndHour"
                    value={formData.workEndHour}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 rounded-xl border border-[#1A1A1E]/15 focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/25 outline-none transition text-sm text-[#1A1A1E] bg-white tabular-nums font-bold cursor-pointer"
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

            {/* Deposit options */}
            <div className="space-y-4 bg-[#F5F5F7] p-5 rounded-2xl border border-[#1A1A1E]/10">
              <div className="flex items-center gap-2 text-[#1A1A1E] font-semibold text-sm">
                <CreditCard className="w-4 h-4 text-[#C09A18]" />
                <span>Політика передоплати (депозит)</span>
              </div>
              <p className="text-xs text-stone-500 leading-relaxed">
                Дозволяє клієнтам вносити лише частину вартості при замовленні, а решту сплачувати на місці.
              </p>
              <div className="space-y-3 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#1A1A1E] font-medium">
                    Дозволити часткову передоплату
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={formData.allowDeposit}
                    onClick={() => handleToggleChange('allowDeposit')}
                    className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#C09A18]/30 ${
                      formData.allowDeposit ? 'bg-[#C09A18]' : 'bg-stone-300'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                        formData.allowDeposit ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {formData.allowDeposit && (
                  <div className="pt-2 border-t border-[#1A1A1E]/10 flex items-center justify-between gap-4">
                    <label
                      htmlFor="depositPercent"
                      className="text-xs font-semibold text-stone-600"
                    >
                      Розмір передоплати (%):
                    </label>
                    <div className="w-28 relative">
                      <input
                        id="depositPercent"
                        name="depositPercent"
                        type="number"
                        min="10"
                        max="100"
                        step="5"
                        value={formData.depositPercent}
                        onChange={handleInputChange}
                        className="w-full px-3 py-1.5 text-right rounded-xl border border-[#1A1A1E]/15 focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/25 outline-none transition text-sm text-[#1A1A1E] bg-white tabular-nums font-bold"
                      />
                      <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 pointer-events-none text-xs">
                        %
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Online Payment Toggle */}
            <div className="md:col-span-2 bg-[#F5F5F7] p-5 rounded-2xl border border-[#1A1A1E]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#C09A18]" />
                  <span className="text-sm font-bold text-[#1A1A1E]">
                    Миттєва онлайн-оплата карткою
                  </span>
                </div>
                <p className="text-xs text-stone-500 max-w-xl">
                  Якщо увімкнено, гості можуть оплатити замовлення онлайн (WayForPay/Monobank) під час чекауту.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={formData.allowOnlineBooking}
                onClick={() => handleToggleChange('allowOnlineBooking')}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#C09A18]/30 ${
                  formData.allowOnlineBooking ? 'bg-[#C09A18]' : 'bg-stone-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    formData.allowOnlineBooking ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Manual Confirmation Toggle */}
            <div className="md:col-span-2 bg-[#F5F5F7] p-5 rounded-2xl border border-[#1A1A1E]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#C09A18]" />
                  <span className="text-sm font-bold text-[#1A1A1E]">
                    Бронювання за запитом (без обов'язкової онлайн-оплати)
                  </span>
                </div>
                <p className="text-xs text-stone-500 max-w-xl">
                  Якщо увімкнено, гості можуть надіслати заявку на бронювання без сплати коштів на сайті, а ви підтверджуєте замовлення вручну або скидаєте посилання на оплату.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={formData.allowManualBooking}
                onClick={() => handleToggleChange('allowManualBooking')}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#C09A18]/30 ${
                  formData.allowManualBooking ? 'bg-[#C09A18]' : 'bg-stone-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                    formData.allowManualBooking ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* 3. Photo Gallery Manager */}
        <div className="bg-white rounded-2xl border border-[#1A1A1E]/10 p-6 md:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1A1A1E]/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#1A1A1E] text-[#C09A18] flex items-center justify-center">
                <ImageIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#1A1A1E]">
                  Фотогалерея комплексу
                </h2>
                <p className="text-xs text-stone-500">
                  Перше фото використовується як головна обкладинка локації ({formData.images.length} фото)
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => setIsUploadModalOpen(true)}
              className="gap-2 rounded-xl border-[#1A1A1E]/15"
            >
              <Plus className="w-4 h-4 text-[#C09A18]" />
              <span>Додати фото (файли або URL)</span>
            </Button>
          </div>

          {/* Images Grid */}
          {formData.images.length === 0 ? (
            <div className="border-2 border-dashed border-[#1A1A1E]/15 rounded-2xl p-8 text-center bg-[#F5F5F7]">
              <ImageIcon className="w-10 h-10 text-stone-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#1A1A1E]">
                У галереї ще немає фотографій
              </p>
              <p className="text-xs text-stone-500 mt-1 max-w-sm mx-auto">
                Завантажте якісні фотографії з території комплексу, щоб привабити більше гостей
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {formData.images.map((imgUrl, index) => (
                <div
                  key={`${imgUrl}-${index}`}
                  className="group relative aspect-4/3 rounded-xl overflow-hidden border border-[#1A1A1E]/10 bg-stone-100 shadow-2xs"
                >
                  <img
                    src={imgUrl}
                    alt={`Комплекс фото ${index + 1}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLElement).setAttribute('src', '/placeholder-cabin.jpg');
                    }}
                  />
                  {index === 0 && (
                    <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-md bg-[#1A1A1E]/90 backdrop-blur-xs text-[#C09A18] text-[10px] font-bold tracking-wider uppercase">
                      Головна
                    </span>
                  )}
                  <div className="absolute inset-0 bg-[#1A1A1E]/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => handleSetMainImage(index)}
                        className="px-2.5 py-1.5 bg-[#1A1A1E]/90 hover:bg-[#C09A18] text-white hover:text-[#1A1A1E] rounded-lg text-xs font-semibold inline-flex items-center gap-1 transition-all shadow-sm cursor-pointer"
                        title="Зробити головним фото"
                      >
                        <Star className="w-3.5 h-3.5" />
                        <span>Зробити головним</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="p-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-transform hover:scale-110 shadow-sm cursor-pointer"
                      title="Видалити це фото"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Save Action Bar */}
        <div className="flex items-center justify-between pt-4 border-t border-[#1A1A1E]/10">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <Info className="w-4 h-4 text-[#C09A18]" />
            <span>Зміни набувають чинності відразу після збереження</span>
          </div>
          <Button
            type="submit"
            variant="ochre"
            disabled={isSaving}
            className="rounded-xl px-6 py-2.5 font-bold"
          >
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{isSaving ? 'Збереження...' : 'Зберегти зміни'}</span>
          </Button>
        </div>
      </form>

      {/* Upload Images Modal */}
      <UploadImagesModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadSuccess={handleUploadedImages}
        folder="locations"
      />

      {/* Create Location Modal */}
      <CreateLocationModal
        isOpen={isCreateModalOpen}
        onOpenChange={setIsCreateModalOpen}
        onSuccess={() => refetchLocations()}
      />
    </div>
  );
}
