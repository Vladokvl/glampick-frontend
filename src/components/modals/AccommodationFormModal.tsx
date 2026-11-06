'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { adminApi } from '@/lib/api/admin';
import { Accommodation, PricingTemplate, SharedAsset } from '@/lib/types';
import { UploadImagesModal } from './UploadImagesModal';
import { Loader2, Plus, Trash2, Upload, ImageIcon, Star } from 'lucide-react';
import { AccommodationPricingSection } from './accommodation-form/AccommodationPricingSection';
import { AccommodationDetailsSection } from './accommodation-form/AccommodationDetailsSection';

interface AccommodationFormModalProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  locationId: string;
  accommodation?: Accommodation | null;
  isDuplicate?: boolean;
  pricingTemplates?: PricingTemplate[];
  sharedAssets?: SharedAsset[];
  onSuccess?: () => void;
}

export function AccommodationFormModal({
  isOpen,
  onOpenChange,
  onClose,
  locationId,
  accommodation,
  isDuplicate = false,
  pricingTemplates = [],
  sharedAssets = [],
  onSuccess,
}: AccommodationFormModalProps) {
  const queryClient = useQueryClient();
  const isEditing = Boolean(accommodation) && !isDuplicate;

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [pricePerNight, setPricePerNight] = useState<number | ''>(5000);
  const [weekendPrice, setWeekendPrice] = useState<number | ''>('');
  const [capacityIncluded, setCapacityIncluded] = useState<number | ''>(2);
  const [capacityMax, setCapacityMax] = useState<number | ''>(4);
  const [extraGuestFee, setExtraGuestFee] = useState<number | ''>(500);

  const [minNights, setMinNights] = useState<number | ''>(1);
  const [bedrooms, setBedrooms] = useState<number | ''>(1);
  const [area, setArea] = useState<number | ''>(35);
  const [checkInTime, setCheckInTime] = useState('14:00');
  const [checkOutTime, setCheckOutTime] = useState('11:00');

  const [pricingTemplateId, setPricingTemplateId] = useState<string>('');
  const [sharedAssetId, setSharedAssetId] = useState<string>('');
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [manualUrl, setManualUrl] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const handleOpenChange = (open: boolean) => {
    onOpenChange?.(open);
    if (!open) onClose?.();
  };

  useEffect(() => {
    if (isOpen) {
      if (accommodation) {
        setName(isDuplicate ? `${accommodation.name || ''} (копія)`.trim() : (accommodation.name || ''));
        setDescription(accommodation.description || '');
        setPricePerNight(accommodation.pricePerNight ?? 5000);
        setWeekendPrice(accommodation.weekendPrice ?? '');
        setCapacityIncluded(accommodation.capacityIncluded ?? 2);
        setCapacityMax(accommodation.capacityMax ?? 4);
        setExtraGuestFee(accommodation.extraGuestFee ?? 500);
        setMinNights(accommodation.minNights ?? 1);
        setBedrooms((accommodation as any).bedrooms ?? 1);
        setArea((accommodation as any).area ?? '');
        setCheckInTime((accommodation as any).checkInTime || '14:00');
        setCheckOutTime((accommodation as any).checkOutTime || '11:00');
        setPricingTemplateId(accommodation.pricingTemplateId || '');
        setSharedAssetId(accommodation.sharedAssetId || '');
        setImageUrls(accommodation.images ? [...accommodation.images] : []);
      } else {
        setName('');
        setDescription('');
        setPricePerNight(5000);
        setWeekendPrice('');
        setCapacityIncluded(2);
        setCapacityMax(4);
        setExtraGuestFee(500);
        setMinNights(1);
        setBedrooms(1);
        setArea(35);
        setCheckInTime('14:00');
        setCheckOutTime('11:00');
        setPricingTemplateId('');
        setSharedAssetId('');
        setImageUrls([]);
      }
      setManualUrl('');
    }
  }, [isOpen, accommodation]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      toast.error('Вкажіть назву помешкання');
      return;
    }

    const priceNum = Number(pricePerNight);
    if (isNaN(priceNum) || priceNum < 0) {
      toast.error('Вкажіть коректну базову ціну');
      return;
    }

    const capInc = Number(capacityIncluded) || 2;
    const capMax = Number(capacityMax) || capInc;
    if (capMax < capInc) {
      toast.error('Максимальна місткість не може бути меншою за базову');
      return;
    }

    const payload: any = {
      name: name.trim(),
      description: description.trim() || undefined,
      pricePerNight: priceNum,
      weekendPrice: weekendPrice !== '' ? Number(weekendPrice) : undefined,
      capacityIncluded: capInc,
      capacityMax: capMax,
      extraGuestFee: extraGuestFee !== '' ? Number(extraGuestFee) : 0,
      minNights: Number(minNights) || 1,
      bedrooms: bedrooms !== '' ? Number(bedrooms) : undefined,
      area: area !== '' ? Number(area) : undefined,
      checkInTime: checkInTime || '14:00',
      checkOutTime: checkOutTime || '11:00',
      images: imageUrls,
      pricingTemplateId: pricingTemplateId || undefined,
      sharedAssetId: sharedAssetId || undefined,
    };

    try {
      setIsSubmitting(true);

      if (isEditing && accommodation) {
        await adminApi.updateAccommodation(accommodation.id, payload);
        toast.success('Помешкання успішно оновлено');
      } else {
        await adminApi.createAccommodation(locationId, payload);
        toast.success(isDuplicate ? 'Копію помешкання успішно створено' : 'Помешкання успішно створено');
      }

      await queryClient.invalidateQueries({ queryKey: ['admin-accommodations'] });
      await queryClient.invalidateQueries({ queryKey: ['admin-accommodations', locationId] });
      await queryClient.refetchQueries({ queryKey: ['admin-accommodations', locationId] });
      onSuccess?.();
      handleOpenChange(false);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Помилка збереження помешкання';
      toast.error(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto overscroll-contain bg-white rounded-2xl border border-[#1A1A1E]/15 p-6 sm:p-8 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1E]">
              {isDuplicate
                ? 'Копіювати помешкання'
                : isEditing
                ? 'Редагувати помешкання'
                : 'Додати нове помешкання'}
            </DialogTitle>
            <DialogDescription className="text-sm text-[#1A1A1E]/60">
              {isDuplicate
                ? 'Створення нового помешкання на основі існуючого з усіма скопійованими налаштуваннями та тарифами.'
                : isEditing
                ? 'Змініть параметри, місткість, тарифи або додайте нові фотографії.'
                : 'Заповніть деталі нового помешкання для бронювання гостями.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6 pt-2">
            <div className="space-y-1.5">
              <label htmlFor="accommodation-name" className="block text-xs font-semibold tracking-wide text-[#1A1A1E]">
                Назва помешкання <span className="text-rose-500">*</span>
              </label>
              <input
                id="accommodation-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="напр. Котедж «Лісова Тиша», Шале #1 або Сімейний будиночок"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all placeholder:text-[#1A1A1E]/30"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="accommodation-description" className="block text-xs font-semibold tracking-wide text-[#1A1A1E]">
                Опис
              </label>
              <textarea
                id="accommodation-description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Опишіть зручності, панорамний вид, атмосферу та особливості..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#1A1A1E]/15 bg-white text-[#1A1A1E] text-sm focus:outline-none focus:border-[#C09A18] focus:ring-2 focus:ring-[#C09A18]/20 transition-all resize-y placeholder:text-[#1A1A1E]/30"
              />
            </div>

            <AccommodationPricingSection
              pricePerNight={pricePerNight}
              setPricePerNight={setPricePerNight}
              weekendPrice={weekendPrice}
              setWeekendPrice={setWeekendPrice}
              capacityIncluded={capacityIncluded}
              setCapacityIncluded={setCapacityIncluded}
              capacityMax={capacityMax}
              setCapacityMax={setCapacityMax}
              extraGuestFee={extraGuestFee}
              setExtraGuestFee={setExtraGuestFee}
              pricingTemplateId={pricingTemplateId}
              setPricingTemplateId={setPricingTemplateId}
              pricingTemplates={pricingTemplates}
            />

            <AccommodationDetailsSection
              minNights={minNights}
              setMinNights={setMinNights}
              bedrooms={bedrooms}
              setBedrooms={setBedrooms}
              area={area}
              setArea={setArea}
              checkInTime={checkInTime}
              setCheckInTime={setCheckInTime}
              checkOutTime={checkOutTime}
              setCheckOutTime={setCheckOutTime}
              sharedAssetId={sharedAssetId}
              setSharedAssetId={setSharedAssetId}
              sharedAssets={sharedAssets}
            />

            {/* Фотографії помешкання */}
            <div className="space-y-3 pt-2 border-t border-[#1A1A1E]/10">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#1A1A1E]">Фотографії помешкання</h4>
                  <p className="text-xs text-[#1A1A1E]/60">Завантажте фото або додайте посилання</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#1A1A1E]/15 bg-[#ECECEE] hover:bg-[#ECECEE]/70 text-xs font-semibold text-[#1A1A1E] transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Завантажити файли / вставити скріншот</span>
                </button>
              </div>

              {imageUrls.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {imageUrls.map((url, idx) => (
                    <div key={idx} className="relative group rounded-xl overflow-hidden border border-[#1A1A1E]/10 aspect-video bg-[#ECECEE]/40">
                      <img src={url} alt={`Фото ${idx + 1}`} className="w-full h-full object-cover" />
                      {idx === 0 ? (
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#1A1A1E]/90 text-[#C09A18] text-[9px] font-bold uppercase tracking-wider">
                          Головна
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setImageUrls((prev) => {
                              const next = [...prev];
                              const [selected] = next.splice(idx, 1);
                              next.unshift(selected);
                              return next;
                            });
                            toast.success('Головне фото змінено');
                          }}
                          className="absolute top-1.5 left-1.5 p-1 bg-[#1A1A1E]/80 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#C09A18] hover:text-[#1A1A1E] cursor-pointer"
                          title="Зробити головним фото"
                        >
                          <Star className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setImageUrls((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1.5 right-1.5 p-1 bg-[#1A1A1E]/80 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-600 cursor-pointer"
                        title="Видалити фото"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  onClick={() => setIsUploadModalOpen(true)}
                  className="rounded-xl border-2 border-dashed border-[#1A1A1E]/15 p-6 text-center cursor-pointer hover:border-[#C09A18] bg-[#F5F5F7] transition-colors"
                >
                  <ImageIcon className="w-8 h-8 text-[#1A1A1E]/40 mx-auto mb-2" />
                  <p className="text-xs font-semibold text-[#1A1A1E]">Немає доданих фотографій</p>
                  <p className="text-[11px] text-[#1A1A1E]/50 mt-0.5">Натисніть для завантаження файлів або Ctrl+V</p>
                </div>
              )}
            </div>

            <DialogFooter className="gap-2 sm:gap-0 pt-4 border-t border-[#1A1A1E]/10">
              <button
                type="button"
                onClick={() => handleOpenChange(false)}
                className="px-4 py-2.5 rounded-xl border border-[#1A1A1E]/15 text-[#1A1A1E] text-sm font-semibold hover:bg-[#ECECEE]/50 transition-colors"
              >
                Скасувати
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#C09A18] hover:bg-[#A88512] text-[#1A1A1E] text-sm font-semibold active:scale-[0.98] transition-all disabled:opacity-50 shadow-xs"
              >
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin text-[#1A1A1E]" /> : null}
                <span>{isDuplicate ? 'Створити копію' : isEditing ? 'Зберегти зміни' : 'Створити помешкання'}</span>
              </button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <UploadImagesModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        folder="accommodations"
        onUploaded={(urls) => {
          setImageUrls((prev) => [...prev, ...urls]);
          toast.success(`Додано ${urls.length} фото`);
        }}
      />
    </>
  );
}
