'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { adminApi } from '@/lib/api/admin';
import { UploadImagesModal } from './UploadImagesModal';
import { Upload, Trash2, ImageIcon } from 'lucide-react';
import {
  ServiceFormModalProps,
  ServiceFormValues,
  SlotMode,
} from './service-form/serviceForm.types';
import {
  autoGenerateSlotGrid,
  detectSlotCollisions,
  parseMinutes,
} from './service-form/serviceForm.helpers';
import { ServicePresets, PresetType } from './service-form/ServicePresets';
import { ServiceBasicInfo } from './service-form/ServiceBasicInfo';
import { ServiceTechnicalBuffers } from './service-form/ServiceTechnicalBuffers';
import { ServiceSlotModeSelector } from './service-form/ServiceSlotModeSelector';
import { ServiceFixedSlotsBuilder } from './service-form/ServiceFixedSlotsBuilder';
import { ServiceSharedAssetSection } from './service-form/ServiceSharedAssetSection';

export const ServiceFormModal: React.FC<ServiceFormModalProps> = ({
  isOpen,
  onOpenChange,
  onClose,
  locationId,
  service,
  isDuplicate = false,
  sharedAssets = [],
  onSuccess,
}) => {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const isEditing = Boolean(service) && !isDuplicate;
  const [slotMode, setSlotMode] = React.useState<SlotMode>('DYNAMIC_STEP');
  const [fixedSlots, setFixedSlots] = React.useState<string[]>(['11:00', '15:00', '19:00']);
  const [autoCreateAsset, setAutoCreateAsset] = React.useState(false);
  const [imageUrls, setImageUrls] = React.useState<string[]>([]);
  const [isUploadModalOpen, setIsUploadModalOpen] = React.useState(false);

  const handleClose = () => {
    onOpenChange?.(false);
    onClose?.();
  };

  const { register, handleSubmit, reset, setValue, watch } = useForm<ServiceFormValues>({
    defaultValues: {
      name: service?.name || '',
      category: service?.category || 'HOT_TUB',
      description: service?.description || '',
      basePrice: service?.basePrice || 2000,
      durationMinutes: service?.durationMinutes || 120,
      pricePerExtraHour: service?.pricePerExtraHour || 500,
      capacityMax: service?.capacityMax || 6,
      bufferBeforeMin: service?.bufferBeforeMin ?? 60,
      bufferAfterMin: service?.bufferAfterMin ?? 30,
      slotStepMinutes: service?.slotStepMinutes || 60,
      isStandalone: service?.isStandalone ?? true,
      sharedAssetId: service?.sharedAssetId || '',
    },
  });

  const durationMin = Number(watch('durationMinutes')) || 120;
  const bufferBefore = Number(watch('bufferBeforeMin')) || 0;
  const bufferAfter = Number(watch('bufferAfterMin')) || 0;
  const category = watch('category');
  const slotStepMinutes = Number(watch('slotStepMinutes')) || 60;
  const sharedAssetId = watch('sharedAssetId') || '';
  const isStandalone = watch('isStandalone') ?? true;

  React.useEffect(() => {
    if (isOpen) {
      setSlotMode(service?.slotMode || 'DYNAMIC_STEP');
      if (service?.fixedSlotTimes && service.fixedSlotTimes.length > 0) {
        setFixedSlots([...service.fixedSlotTimes].sort());
      } else {
        setFixedSlots(['11:00', '15:00', '19:00']);
      }
      setAutoCreateAsset(false);
      if (service?.images && service.images.length > 0) {
        setImageUrls([...service.images]);
      } else if (service?.imageUrls && service.imageUrls.length > 0) {
        setImageUrls([...service.imageUrls]);
      } else {
        setImageUrls([]);
      }

      reset({
        name: isDuplicate ? `${service?.name || ''} (копія)`.trim() : (service?.name || ''),
        category: service?.category || 'HOT_TUB',
        description: service?.description || '',
        basePrice: service?.basePrice || 2000,
        durationMinutes: service?.durationMinutes || 120,
        pricePerExtraHour: service?.pricePerExtraHour || 500,
        capacityMax: service?.capacityMax || 6,
        bufferBeforeMin: service?.bufferBeforeMin ?? 60,
        bufferAfterMin: service?.bufferAfterMin ?? 30,
        slotStepMinutes: service?.slotStepMinutes || 60,
        isStandalone: service?.isStandalone ?? true,
        sharedAssetId: isDuplicate ? '' : (service?.sharedAssetId || ''),
      });
    }
  }, [isOpen, service, isDuplicate, reset]);

  const applyPreset = (type: PresetType) => {
    if (type === 'CHAN') {
      setValue('name', 'Чан на дровах');
      setValue('category', 'HOT_TUB');
      setValue('basePrice', 2000);
      setValue('durationMinutes', 120);
      setValue('pricePerExtraHour', 500);
      setValue('bufferBeforeMin', 60);
      setValue('bufferAfterMin', 30);
      setValue('slotStepMinutes', 60);
      setSlotMode('DYNAMIC_STEP');
      setAutoCreateAsset(true);
    } else if (type === 'JACUZZI') {
      setValue('name', 'Тепле електро-джакузі');
      setValue('category', 'JACUZZI');
      setValue('basePrice', 1500);
      setValue('durationMinutes', 120);
      setValue('pricePerExtraHour', 400);
      setValue('bufferBeforeMin', 15);
      setValue('bufferAfterMin', 30);
      setValue('slotStepMinutes', 60);
      setSlotMode('DYNAMIC_STEP');
      setAutoCreateAsset(true);
    } else if (type === 'SAUNA') {
      setValue('name', 'Карпатська лазня на дровах');
      setValue('category', 'SAUNA');
      setValue('basePrice', 1800);
      setValue('durationMinutes', 120);
      setValue('pricePerExtraHour', 450);
      setValue('capacityMax', 8);
      setValue('bufferBeforeMin', 60);
      setValue('bufferAfterMin', 30);
      setSlotMode('FIXED_SLOTS');
      setFixedSlots(['11:00', '15:00', '19:00']);
      setAutoCreateAsset(true);
    } else if (type === 'BBQ') {
      setValue('name', 'Альтанка з мангалом');
      setValue('category', 'BBQ');
      setValue('basePrice', 1000);
      setValue('durationMinutes', 180);
      setValue('pricePerExtraHour', 300);
      setValue('capacityMax', 12);
      setValue('bufferBeforeMin', 15);
      setValue('bufferAfterMin', 30);
      setValue('slotStepMinutes', 60);
      setSlotMode('DYNAMIC_STEP');
      setAutoCreateAsset(true);
    }
    toast.info('Пресет застосовано');
  };

  const toggleFixedSlot = (time: string) => {
    setFixedSlots((prev) =>
      prev.includes(time)
        ? prev.filter((t) => t !== time)
        : [...prev, time].sort((a, b) => parseMinutes(a) - parseMinutes(b))
    );
  };

  const handleAutoGenerateGrid = () => {
    const generated = autoGenerateSlotGrid(durationMin, bufferBefore, bufferAfter);
    if (generated.length === 0) {
      toast.error('Сумарний час сеансу та буферів перевищує робочий день');
      return;
    }
    setFixedSlots(generated);
    toast.success(`Згенеровано ${generated.length} слоти з урахуванням розтопки (${bufferBefore} хв) та клінінгу (${bufferAfter} хв)`);
  };

  const collisionWarnings = React.useMemo(() => {
    return detectSlotCollisions(fixedSlots, durationMin, bufferBefore, bufferAfter);
  }, [fixedSlots, durationMin, bufferBefore, bufferAfter]);

  const onSubmit = async (data: ServiceFormValues) => {
    setIsSubmitting(true);
    try {
      if (slotMode === 'FIXED_SLOTS' && fixedSlots.length === 0) {
        toast.error('Додайте щонайменше 1 фіксований слот часу для гостей');
        setIsSubmitting(false);
        return;
      }

      const payload = {
        ...data,
        images: imageUrls,
        basePrice: Number(data.basePrice),
        durationMinutes: Number(data.durationMinutes),
        pricePerExtraHour: Number(data.pricePerExtraHour),
        capacityMax: Number(data.capacityMax),
        bufferBeforeMin: Number(data.bufferBeforeMin),
        bufferAfterMin: Number(data.bufferAfterMin),
        slotMode,
        slotStepMinutes: Number(data.slotStepMinutes) || 60,
        fixedSlotTimes: slotMode === 'FIXED_SLOTS' ? fixedSlots : [],
        sharedAssetId: autoCreateAsset ? undefined : (data.sharedAssetId || undefined),
        autoCreateSharedAsset: (!isEditing || isDuplicate) && autoCreateAsset,
      };

      if (isEditing && service) {
        await adminApi.updateService(service.id, payload);
        toast.success('Послугу оновлено');
      } else {
        await adminApi.createService(locationId, payload);
        toast.success(isDuplicate ? 'Копію послуги успішно створено' : 'Послугу успішно створено');
      }
      onSuccess();
      handleClose();
    } catch (error: any) {
      toast.error(error?.response?.data?.message || 'Помилка при збереженні послуги');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
        <DialogContent className="max-w-2xl max-h-[92vh] overflow-y-auto rounded-2xl border border-[#1A1A1E]/15 bg-white p-6 sm:p-8 shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1E]">
              {isDuplicate ? 'Копіювати послугу' : isEditing ? 'Редагувати послугу' : 'Створити нову послугу'}
            </DialogTitle>
          </DialogHeader>

          {!service && !isDuplicate && <ServicePresets onApplyPreset={applyPreset} />}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-2">
            <ServiceBasicInfo
              register={register}
              category={category}
              onCategoryChange={(val) => setValue('category', val)}
            />

            <ServiceTechnicalBuffers
              register={register}
              bufferBefore={bufferBefore}
              bufferAfter={bufferAfter}
              onBufferBeforeChange={(val) => setValue('bufferBeforeMin', val)}
              onBufferAfterChange={(val) => setValue('bufferAfterMin', val)}
            />

            <div className="rounded-2xl border border-[#1A1A1E]/15 bg-[#F5F5F7] p-5 space-y-5">
              <ServiceSlotModeSelector
                slotMode={slotMode}
                onSlotModeChange={setSlotMode}
                slotStepMinutes={slotStepMinutes}
                onSlotStepChange={(val) => setValue('slotStepMinutes', val)}
              />

              {slotMode === 'FIXED_SLOTS' && (
                <ServiceFixedSlotsBuilder
                  fixedSlots={fixedSlots}
                  durationMin={durationMin}
                  collisionWarnings={collisionWarnings}
                  onToggleSlot={toggleFixedSlot}
                  onSetSlots={setFixedSlots}
                  onAutoGenerateGrid={handleAutoGenerateGrid}
                />
              )}
            </div>

            <ServiceSharedAssetSection
              isEditing={!!service}
              autoCreateAsset={autoCreateAsset}
              onAutoCreateAssetChange={setAutoCreateAsset}
              sharedAssetId={sharedAssetId}
              onSharedAssetIdChange={(val) => setValue('sharedAssetId', val)}
              sharedAssets={sharedAssets}
              isStandalone={isStandalone}
              onIsStandaloneChange={(val) => setValue('isStandalone', val)}
            />

            {/* Фотографії послуги */}
            <div className="space-y-3 pt-2 border-t border-[#1A1A1E]/10">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-[#1A1A1E]">Фотографії послуги</h4>
                  <p className="text-xs text-[#1A1A1E]/60">Завантажте фото чану, сауни чи СПА або вставте посилання</p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#1A1A1E]/15 bg-[#ECECEE] hover:bg-[#ECECEE]/70 text-xs font-semibold text-[#1A1A1E] transition-colors cursor-pointer"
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
                      <button
                        type="button"
                        onClick={() => setImageUrls((prev) => prev.filter((_, i) => i !== idx))}
                        className="absolute top-1.5 right-1.5 p-1 bg-[#1A1A1E]/80 text-white rounded-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-rose-600 cursor-pointer"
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

            <Button
              type="submit"
              className="w-full bg-[#C09A18] hover:bg-[#A88512] text-[#1A1A1E] font-semibold h-11 active:scale-[0.98] transition-all shadow-xs cursor-pointer"
              disabled={isSubmitting}
            >
              {isSubmitting
                ? 'Збереження...'
                : isDuplicate
                ? 'Створити копію послуги'
                : isEditing
                ? 'Зберегти зміни'
                : 'Створити послугу'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <UploadImagesModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        folder="services"
        onUploaded={(urls) => {
          setImageUrls((prev) => [...prev, ...urls]);
          toast.success(`Додано ${urls.length} фото`);
        }}
      />
    </>
  );
};

export default ServiceFormModal;
