'use client';

import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { adminApi } from '@/lib/api/admin';
import {
  Accommodation,
  Service,
  LinkServiceDto,
  AccommodationServiceLink,
} from '@/lib/types';
import { toast } from 'sonner';
import {
  Loader2,
  Plus,
  Trash2,
  Gift,
  ShieldCheck,
  Clock,
  Link2,
  Tag,
  Info,
} from 'lucide-react';
import { FormFieldTooltip } from '@/components/ui/FormFieldTooltip';

interface LinkServiceToAccommodationModalProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  accommodation?: Accommodation | null;
  accommodationId?: string;
  locationId?: string;
  availableServices?: Service[];
  onSuccess?: () => void;
}

export function LinkServiceToAccommodationModal({
  isOpen,
  onOpenChange,
  onClose,
  accommodation: propAccommodation,
  accommodationId,
  locationId,
  availableServices: propAvailableServices = [],
  onSuccess,
}: LinkServiceToAccommodationModalProps) {
  const [accommodation, setAccommodation] = useState<Accommodation | null>(
    propAccommodation || null
  );
  const [availableServices, setAvailableServices] = useState<Service[]>(
    propAvailableServices
  );
  const [isLoadingDetails, setIsLoadingDetails] = useState<boolean>(false);

  const [selectedServiceId, setSelectedServiceId] = useState<string>('');
  const [isFreeWithStay, setIsFreeWithStay] = useState<boolean>(false);
  const [specialPrice, setSpecialPrice] = useState<string>('');
  const [isExclusiveToGuests, setIsExclusiveToGuests] = useState<boolean>(false);
  const [isUnlimitedTime, setIsUnlimitedTime] = useState<boolean>(false);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [deletingLinkId, setDeletingLinkId] = useState<string | null>(null);

  const resetForm = () => {
    setSelectedServiceId('');
    setIsFreeWithStay(false);
    setSpecialPrice('');
    setIsExclusiveToGuests(false);
    setIsUnlimitedTime(false);
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      resetForm();
      if (onClose) onClose();
    }
    if (onOpenChange) {
      onOpenChange(open);
    }
  };

  useEffect(() => {
    if (propAccommodation) {
      setAccommodation(propAccommodation);
    }
  }, [propAccommodation]);

  useEffect(() => {
    if (propAvailableServices && propAvailableServices.length > 0) {
      setAvailableServices(propAvailableServices);
    }
  }, [propAvailableServices]);

  useEffect(() => {
    if (!isOpen) {
      resetForm();
      return;
    }

    const fetchData = async () => {
      // If we don't have an accommodation object, but have accommodationId, fetch it
      let currentAcc = propAccommodation || null;
      if (!currentAcc && accommodationId) {
        setIsLoadingDetails(true);
        try {
          const res = await adminApi.getAccommodation(accommodationId);
          currentAcc = res;
          setAccommodation(res);
        } catch (err: any) {
          toast.error('Не вдалося завантажити інформацію про будиночок');
        } finally {
          setIsLoadingDetails(false);
        }
      }

      // If services weren't provided or empty, but we have locationId (or can extract from accommodation), fetch services
      if (!propAvailableServices || propAvailableServices.length === 0) {
        const targetLocationId = locationId || currentAcc?.locationId;
        if (targetLocationId) {
          try {
            const list = await adminApi.getServices(targetLocationId);
            setAvailableServices(Array.isArray(list) ? list : []);
          } catch (err) {
            // silent or toast if critical
          }
        }
      }
    };

    fetchData();
  }, [isOpen, accommodationId, locationId, propAccommodation, propAvailableServices]);

  const existingLinks: AccommodationServiceLink[] =
    accommodation?.services || (accommodation as any)?.serviceLinks || [];

  const linkedServiceIds = new Set(existingLinks.map((l) => l.serviceId));
  const unlinkedServices = availableServices.filter(
    (s) => !linkedServiceIds.has(s.id)
  );

  const handleLinkService = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!accommodation && !accommodationId) return;
    const targetAccId = accommodation?.id || accommodationId;
    if (!targetAccId) return;

    if (!selectedServiceId) {
      toast.error('Будь ласка, оберіть послугу зі списку');
      return;
    }

    if (!isFreeWithStay && specialPrice !== '' && Number(specialPrice) < 0) {
      toast.error('Ціна не може бути відʼємною');
      return;
    }

    setIsSubmitting(true);
    try {
      const dto: LinkServiceDto = {
        isFreeWithStay,
        isExclusiveToGuests,
        isUnlimitedTime,
        specialPrice: isFreeWithStay
          ? undefined
          : specialPrice !== ''
          ? Number(specialPrice)
          : undefined,
      };

      await adminApi.linkServiceToAccommodation(
        targetAccId,
        selectedServiceId,
        dto
      );

      toast.success('Послугу успішно додано до проживання');
      resetForm();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        'Не вдалося привʼязати послугу. Спробуйте ще раз.';
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUnlink = async (linkId: string) => {
    setDeletingLinkId(linkId);
    try {
      await adminApi.unlinkServiceFromAccommodation(linkId);
      toast.success('Послугу успішно відʼєднано');
      if (onSuccess) onSuccess();
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        'Помилка при видаленні звʼязку з послугою.';
      toast.error(msg);
    } finally {
      setDeletingLinkId(null);
    }
  };

  const getServiceName = (link: AccommodationServiceLink) => {
    if (link.service?.name) return link.service.name;
    const found = availableServices.find((s) => s.id === link.serviceId);
    return found ? found.name : 'Послуга';
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[#1A1A1E]/15 bg-white p-6 shadow-xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C09A18]/15 text-[#8F7210]">
              <Link2 className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1E]">
                Послуги та бонуси для помешкання
              </DialogTitle>
              <DialogDescription className="text-sm text-[#1A1A1E]/60">
                {isLoadingDetails
                  ? 'Завантаження...'
                  : accommodation
                  ? accommodation.name
                  : 'Налаштування послуг'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {isLoadingDetails ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-[#C09A18]" />
          </div>
        ) : (
          <>
            {/* Existing Linked Services Section */}
            <div className="mt-4 space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
                Підключені послуги ({existingLinks.length})
              </h3>

              {existingLinks.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#1A1A1E]/15 bg-[#F5F5F7] p-6 text-center text-sm text-[#1A1A1E]/60">
                  До цього будиночка ще не додано жодних додаткових чи включених послуг.
                </div>
              ) : (
                <div className="divide-y divide-[#1A1A1E]/10 rounded-xl border border-[#1A1A1E]/15 bg-white">
                  {existingLinks.map((link) => {
                    const serviceName = getServiceName(link);
                    const isDeleting = deletingLinkId === link.id;

                    return (
                      <div
                        key={link.id}
                        className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between hover:bg-[#ECECEE]/40 transition-colors"
                      >
                        <div className="space-y-1">
                          <div className="font-semibold text-[#1A1A1E] text-sm">
                            {serviceName}
                          </div>

                          <div className="flex flex-wrap gap-1.5 text-xs">
                            {link.isFreeWithStay ? (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-[#C09A18]/15 border border-[#C09A18]/30 px-2 py-0.5 font-semibold text-[#8F7210]">
                                <Gift className="h-3 w-3" /> Безкоштовно для гостей
                              </span>
                            ) : link.specialPrice !== null &&
                              link.specialPrice !== undefined ? (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-[#1A1A1E]/5 border border-[#1A1A1E]/10 px-2 py-0.5 font-semibold text-[#1A1A1E]">
                                <Tag className="h-3 w-3 text-[#C09A18]" /> Спец. ціна: {link.specialPrice} ₴
                              </span>
                            ) : null}

                            {link.isExclusiveToGuests && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-[#1A1A1E]/5 border border-[#1A1A1E]/10 px-2 py-0.5 font-semibold text-[#1A1A1E]/80">
                                <ShieldCheck className="h-3 w-3" /> Тільки для гостей
                              </span>
                            )}

                            {link.isUnlimitedTime && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-[#1A1A1E]/5 border border-[#1A1A1E]/10 px-2 py-0.5 font-semibold text-[#1A1A1E]/80">
                                <Clock className="h-3 w-3" /> Безлімітний час
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() => handleUnlink(link.id)}
                            disabled={isDeleting || isSubmitting}
                            className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50 transition-colors"
                            title="Відʼєднати послугу"
                          >
                            {isDeleting ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Trash2 className="h-3.5 w-3.5" />
                            )}
                            <span>Видалити</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Link New Service Form */}
            <div className="mt-6 border-t border-[#1A1A1E]/10 pt-5">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-[#1A1A1E]">
                Додати послугу до помешкання
              </h3>

              {availableServices.length === 0 && (
                <div className="rounded-xl bg-amber-50 border border-amber-200/80 p-3.5 text-xs text-amber-900 flex items-start gap-2 mb-4">
                  <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <strong>У вашому комплексі ще немає створених послуг.</strong>
                    <p className="mt-0.5 text-amber-800">
                      Щоб прив’язати чан, баню, мангал чи прокат до цього помешкання, спочатку відкрийте розділ <strong>«Послуги»</strong> в меню зліва та створіть їх.
                    </p>
                  </div>
                </div>
              )}

              <form onSubmit={handleLinkService} className="space-y-4">
                <div>
                  <label
                    htmlFor="serviceSelect"
                    className="mb-1 flex items-center text-xs font-semibold text-[#1A1A1E]"
                  >
                    <span>Виберіть послугу <span className="text-rose-500">*</span></span>
                    <FormFieldTooltip content="Оберіть послугу з наявних у вашому комплексі, щоб налаштувати спеціальні умови для мешканців цього будиночка." />
                  </label>
                  <select
                    id="serviceSelect"
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    disabled={isSubmitting || unlinkedServices.length === 0}
                    className="w-full rounded-xl border border-[#1A1A1E]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1A1E] shadow-xs focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 disabled:bg-[#ECECEE]/40 disabled:text-[#1A1A1E]/40 cursor-pointer"
                    required
                  >
                    <option value="">
                      {availableServices.length === 0
                        ? '— Немає створених послуг (додайте їх у розділі «Послуги») —'
                        : unlinkedServices.length === 0
                        ? '— Усі створені послуги вже підключені до цього житла —'
                        : '— Оберіть послугу —'}
                    </option>
                    {unlinkedServices.map((srv) => (
                      <option key={srv.id} value={srv.id}>
                        {srv.name} (базова ціна: {srv.price ?? srv.basePrice ?? 0} ₴)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Checkbox: Free with Stay */}
                <div className="space-y-3 rounded-xl border border-[#1A1A1E]/15 bg-[#F5F5F7] p-3.5">
                  <label className="flex cursor-pointer items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={isFreeWithStay}
                      onChange={(e) => {
                        setIsFreeWithStay(e.target.checked);
                        if (e.target.checked) {
                          setSpecialPrice('');
                        }
                      }}
                      disabled={isSubmitting}
                      className="mt-0.5 h-4 w-4 rounded border-[#1A1A1E]/20 text-[#C09A18] accent-[#C09A18] focus:ring-[#C09A18]"
                    />
                    <div className="text-xs">
                      <span className="font-bold text-[#1A1A1E]">
                        Включено у вартість проживання (Безкоштовно)
                      </span>
                      <p className="text-[#1A1A1E]/60">
                        Гість отримає цю послугу як комплімент або бонус до бронювання будинку.
                      </p>
                    </div>
                  </label>

                  {/* Special Price (hidden/disabled if free) */}
                  {!isFreeWithStay && (
                    <div className="pt-2">
                      <label
                        htmlFor="specialPriceInput"
                        className="mb-1 block text-xs font-semibold text-[#1A1A1E]"
                      >
                        Спеціальна ціна для мешканців (₴)
                      </label>
                      <input
                        id="specialPriceInput"
                        type="number"
                        min="0"
                        step="any"
                        value={specialPrice}
                        onChange={(e) => setSpecialPrice(e.target.value)}
                        placeholder="Залиште порожнім, якщо діє стандартна ціна"
                        disabled={isSubmitting}
                        className="w-full rounded-xl border border-[#1A1A1E]/15 bg-white px-3.5 py-2.5 text-sm text-[#1A1A1E] shadow-xs focus:border-[#C09A18] focus:outline-none focus:ring-2 focus:ring-[#C09A18]/20 tabular-nums placeholder:text-[#1A1A1E]/30"
                      />
                      <p className="mt-1 text-[11px] text-[#1A1A1E]/50">
                        Якщо вказано, для гостей будиночка послуга коштуватиме дешевше за стандартний прайс.
                      </p>
                    </div>
                  )}

                  {/* Exclusive To Guests Checkbox */}
                  <label className="flex cursor-pointer items-start gap-2.5 pt-1">
                    <input
                      type="checkbox"
                      checked={isExclusiveToGuests}
                      onChange={(e) => setIsExclusiveToGuests(e.target.checked)}
                      disabled={isSubmitting}
                      className="mt-0.5 h-4 w-4 rounded border-[#1A1A1E]/20 text-[#C09A18] accent-[#C09A18] focus:ring-[#C09A18]"
                    />
                    <div className="text-xs">
                      <span className="font-bold text-[#1A1A1E]">
                        Приватна послуга суто для цього будиночка
                      </span>
                      <p className="text-[#1A1A1E]/60">
                        Послуга закріплюється за цим помешканням (наприклад, чан на власній терасі) і не пропонуватиметься гостям інших будиночків комплексу.
                      </p>
                    </div>
                  </label>

                  {/* Unlimited Time Checkbox */}
                  <label className="flex cursor-pointer items-start gap-2.5 pt-1">
                    <input
                      type="checkbox"
                      checked={isUnlimitedTime}
                      onChange={(e) => setIsUnlimitedTime(e.target.checked)}
                      disabled={isSubmitting}
                      className="mt-0.5 h-4 w-4 rounded border-[#1A1A1E]/20 text-[#C09A18] accent-[#C09A18] focus:ring-[#C09A18]"
                    />
                    <div className="text-xs">
                      <span className="font-bold text-[#1A1A1E]">
                        Без обмеження по часу
                      </span>
                      <p className="text-[#1A1A1E]/60">
                        Користування доступне протягом усього періоду проживання без погодинної тарифікації.
                      </p>
                    </div>
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleOpenChange(false)}
                    disabled={isSubmitting}
                    className="rounded-xl border border-[#1A1A1E]/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#1A1A1E] hover:bg-[#ECECEE]/50 transition-colors"
                  >
                    Закрити
                  </button>

                  <button
                    type="submit"
                    disabled={
                      isSubmitting ||
                      !selectedServiceId ||
                      unlinkedServices.length === 0
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#C09A18] px-5 py-2.5 text-sm font-semibold text-[#1A1A1E] shadow-xs hover:bg-[#A88512] active:scale-[0.98] disabled:opacity-50 transition-all cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin text-[#1A1A1E]" />
                        <span>Збереження...</span>
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        <span>Підключити послугу</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
