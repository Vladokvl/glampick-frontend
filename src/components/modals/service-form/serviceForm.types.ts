import { Service, ServiceCategory, SharedAsset } from '@/lib/types';

export interface ServiceFormValues {
  name: string;
  category: ServiceCategory;
  description: string;
  basePrice: number;
  durationMinutes: number;
  pricePerExtraHour: number;
  capacityMax: number;
  bufferBeforeMin: number;
  bufferAfterMin: number;
  slotStepMinutes: number;
  isStandalone: boolean;
  sharedAssetId: string;
}

export interface ServiceFormModalProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  locationId: string;
  service?: Service | null;
  isDuplicate?: boolean;
  sharedAssets?: SharedAsset[];
  onSuccess: () => void;
}

export type SlotMode = 'DYNAMIC_STEP' | 'FIXED_SLOTS';

export interface SlotCollisionWarning {
  slot: string;
  message: string;
}
