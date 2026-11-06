// GlamPick TypeScript Definitions (Synced with NestJS + Prisma 7 Schema)

export type UserRole = 'SUPER_ADMIN' | 'HOST' | 'GUEST';

export type SubscriptionTier = 'FREE' | 'STANDARD' | 'EXTENDED';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: UserRole;
  subscriptionTier: SubscriptionTier;
  subscriptionExpiresAt?: string | null;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface SharedAsset {
  id: string;
  locationId: string;
  name: string;
  createdAt?: string;
  accommodations?: Array<{ id: string; name: string }>;
  services?: Array<{ id: string; name: string }>;
  _count?: {
    accommodations?: number;
    services?: number;
  };
}

export interface PricingTemplate {
  id: string;
  locationId: string;
  name: string;
  pricePerNight: number;
  weekendPrice?: number | null;
  weekdayPrice?: number;
  fridayPrice?: number;
  saturdayPrice?: number;
  sundayPrice?: number;
  capacityIncluded: number;
  extraGuestFee: number;
  createdAt?: string;
  updatedAt?: string;
  accommodations?: Array<{ id: string; name: string }>;
  _count?: {
    accommodations?: number;
    services?: number;
  };
}

export interface CreatePricingTemplateDto {
  name: string;
  pricePerNight?: number;
  weekendPrice?: number;
  weekdayPrice?: number;
  fridayPrice?: number;
  saturdayPrice?: number;
  sundayPrice?: number;
  capacityIncluded?: number;
  extraGuestFee?: number;
}

export type DiscountType = 'LENGTH_OF_STAY' | 'EARLY_BIRD' | 'LAST_MINUTE';

export interface DiscountRule {
  id: string;
  locationId: string;
  name: string;
  type?: DiscountType;
  discountPercent?: number;
  discountFixed?: number | null;
  thresholdValue?: number;
  minNights?: number;
  accommodationId?: string | null;
  accommodation?: { id: string; name: string } | null;
  isActive?: boolean;
}

export interface CreateDiscountRuleDto {
  name: string;
  type?: DiscountType;
  discountPercent?: number;
  discountFixed?: number;
  thresholdValue?: number;
  minNights?: number;
  accommodationId?: string;
  isActive?: boolean;
}

export interface SeasonalRate {
  id: string;
  locationId?: string;
  name: string;
  templateId?: string | null;
  template?: PricingTemplate | null;
  accommodationId?: string | null;
  accommodation?: { id: string; name: string } | Accommodation | null;
  serviceId?: string | null;
  service?: Service | null;
  startDate: string;
  endDate: string;
  pricePerNight?: number;
  weekendPrice?: number | null;
  priceOverride?: number | null;
  priceMultiplier?: number | null;
  minStayNights?: number | null;
  createdAt?: string;
}

export interface CreateSeasonalRateDto {
  name: string;
  templateId?: string;
  accommodationId?: string;
  serviceId?: string;
  startDate: string;
  endDate: string;
  pricePerNight?: number;
  weekendPrice?: number;
  priceOverride?: number;
  priceMultiplier?: number;
  minStayNights?: number;
}

export interface BlackoutDate {
  id: string;
  locationId: string;
  accommodationId?: string | null;
  accommodation?: { id: string; name: string } | null;
  serviceId?: string | null;
  service?: { id: string; name: string } | null;
  reason: string;
  startDate: string;
  endDate: string;
  startTime?: string;
  endTime?: string;
}

export interface CreateBlackoutDateDto {
  reason: string;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  accommodationId?: string;
  serviceId?: string;
  locationId?: string;
}

export interface Location {
  id: string;
  ownerId?: string;
  owner?: {
    id: string;
    name?: string;
    email: string;
  };
  name: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  images: string[];
  isPublished?: boolean;
  currency: string;
  timezone?: string;
  workStartHour?: number;
  workEndHour?: number;
  maxDaysInAdvance?: number;
  allowOnlineBooking?: boolean;
  allowManualBooking: boolean;
  allowDeposit: boolean;
  depositPercent: number;
  freeCancellationHours?: number;
  cancellationPolicyText?: string;
  paymentMerchantToken?: string | null;
  accommodations?: Accommodation[];
  services?: Service[];
  sharedAssets?: SharedAsset[];
  pricingTemplates?: PricingTemplate[];
  seasonalRates?: SeasonalRate[];
  discountRules?: DiscountRule[];
  blackoutDates?: BlackoutDate[];
  createdAt?: string;
  updatedAt?: string;
  _count?: {
    accommodations: number;
    services: number;
    orders?: number;
  };
}

export interface CreateLocationDto {
  name: string;
  description?: string;
  address?: string;
  city?: string;
  phone?: string;
  images?: string[];
  isPublished?: boolean;
  timezone?: string;
  currency?: string;
  workStartHour?: number;
  workEndHour?: number;
  maxDaysInAdvance?: number;
  allowOnlineBooking?: boolean;
  allowManualBooking?: boolean;
  allowDeposit?: boolean;
  depositPercent?: number;
  freeCancellationHours?: number;
  cancellationPolicyText?: string;
  paymentMerchantToken?: string;
}

export type UpdateLocationDto = Partial<CreateLocationDto>;

export interface AccommodationServiceLink {
  id: string;
  accommodationId?: string;
  serviceId: string;
  name?: string;
  category?: string;
  specialPrice?: number | null;
  isFreeWithStay: boolean;
  isExclusiveToGuests?: boolean;
  isUnlimitedTime?: boolean;
  service?: Service;
}

export interface LinkServiceDto {
  serviceId?: string;
  specialPrice?: number;
  isFreeWithStay?: boolean;
  isExclusiveToGuests?: boolean;
  isUnlimitedTime?: boolean;
  isIncluded?: boolean;
  isOptional?: boolean;
}

export interface Accommodation {
  id: string;
  locationId: string;
  name: string;
  description: string;
  images: string[];
  imageUrls?: string[];
  area?: number;
  bedrooms?: number;
  pricingTemplateId?: string | null;
  pricingTemplate?: PricingTemplate | null;
  pricePerNight: number;
  basePrice?: number;
  weekendPrice?: number;
  capacityIncluded: number;
  capacityMax: number;
  capacity?: number;
  totalUnits?: number;
  extraGuestFee?: number;
  sharedAssetId?: string | null;
  sharedAsset?: SharedAsset | null;
  minNights: number;
  checkInTime: string;
  checkOutTime: string;
  cleaningBufferMin?: number;
  minNoticeHours?: number;
  isActive?: boolean;
  services?: AccommodationServiceLink[];
  serviceLinks?: AccommodationServiceLink[];
}

export interface CreateAccommodationDto {
  name: string;
  description?: string;
  images?: string[];
  imageUrls?: string[];
  area?: number;
  bedrooms?: number;
  pricingTemplateId?: string;
  pricePerNight?: number;
  basePrice?: number;
  weekendPrice?: number;
  capacityIncluded?: number;
  capacityMax?: number;
  capacity?: number;
  totalUnits?: number;
  extraGuestFee?: number;
  sharedAssetId?: string;
  checkInTime?: string;
  checkOutTime?: string;
  cleaningBufferMin?: number;
  minNights?: number;
  minNoticeHours?: number;
  isActive?: boolean;
}

export type UpdateAccommodationDto = Partial<CreateAccommodationDto>;

export type ServiceCategory =
  | 'HOT_TUB'
  | 'BATH_VATS'
  | 'SAUNA'
  | 'JACUZZI'
  | 'MASSAGE'
  | 'RESTAURANT'
  | 'ENTERTAINMENT'
  | 'HOOKAH'
  | 'BBQ'
  | 'TERRACE'
  | 'OTHER';

export interface ServiceOption {
  id: string;
  serviceId?: string;
  name: string;
  price: number;
  maxQuantity?: number;
  isRequired?: boolean;
  isActive?: boolean;
  description?: string;
}

export interface CreateServiceOptionDto {
  name: string;
  description?: string;
  price: number;
  maxQuantity?: number;
  isRequired?: boolean;
  isActive?: boolean;
}

export interface Service {
  id: string;
  locationId: string;
  name: string;
  description: string;
  images?: string[];
  imageUrls?: string[];
  category: ServiceCategory;
  pricingTemplateId?: string | null;
  price: number; // catalog compatibility
  basePrice?: number; // admin DTO compatibility
  durationMinutes: number;
  pricePerExtraHour: number;
  capacityMax?: number;
  maxGuests?: number;
  totalUnits?: number;
  sharedAssetId?: string | null;
  sharedAsset?: SharedAsset | null;
  bufferBeforeMin?: number;
  bufferAfterMin?: number;
  minNoticeHours?: number;
  slotMode?: 'FIXED_SLOTS' | 'DYNAMIC_STEP';
  slotStepMinutes?: number;
  fixedSlotTimes?: string[];
  isStandalone: boolean;
  isActive?: boolean;
  options: ServiceOption[];
}

export interface CreateServiceDto {
  name: string;
  category?: ServiceCategory;
  description?: string;
  images?: string[];
  imageUrls?: string[];
  pricingTemplateId?: string;
  basePrice: number;
  durationMinutes?: number;
  pricePerExtraHour?: number;
  capacityMax?: number;
  maxGuests?: number;
  totalUnits?: number;
  sharedAssetId?: string;
  autoCreateSharedAsset?: boolean;
  bufferBeforeMin?: number;
  bufferAfterMin?: number;
  minNoticeHours?: number;
  slotMode?: 'FIXED_SLOTS' | 'DYNAMIC_STEP';
  slotStepMinutes?: number;
  fixedSlotTimes?: string[];
  isStandalone?: boolean;
  isActive?: boolean;
}

export type UpdateServiceDto = Partial<CreateServiceDto>;

export interface AddonService {
  serviceId: string;
  name: string;
  description: string;
  category: ServiceCategory;
  price: number;
  isFreeWithStay: boolean;
  isUnlimitedTime: boolean;
  usageRules?: string | null;
  defaultReadyTime?: string | null;
  baseDurationMinutes: number;
  options: ServiceOption[];
}

// Availability
export interface CalendarDay {
  date: string; // YYYY-MM-DD
  isAvailable: boolean;
  price: number;
  minNights?: number;
  reason?: 'BOOKED' | 'BLACKOUT' | 'SHARED_ASSET' | string;
}

export interface AccommodationCalendarResponse {
  accommodationId: string;
  year: number;
  month: number;
  days: CalendarDay[];
}

export interface ServiceSlot {
  startTime: string; // "10:00"
  endTime: string;   // "12:00"
  isAvailable: boolean;
  price?: number;
  reason?: string;
}

export interface ServiceSlotsResponse {
  serviceId: string;
  date: string;
  slots: ServiceSlot[];
}

// Pricing
export interface CalculatePricingDto {
  accommodationId: string;
  checkInDate?: string;
  checkOutDate?: string;
  guestsCount?: number;
  checkIn?: string;
  checkOut?: string;
  guestCount?: number;
}

export interface PricingBreakdownItem {
  date: string;
  price: number;
  isWeekend: boolean;
  seasonName?: string;
}

export interface PricingCalculationResponse {
  basePriceTotal: number;
  extraGuestsFee: number;
  discountAmount: number;
  finalPrice: number;
  nightsCount: number;
  depositAmount: number;
  breakdown: PricingBreakdownItem[];
}

// Orders
export interface CheckoutConfig {
  locationId: string;
  allowOnlineBooking?: boolean;
  allowManualBooking: boolean;
  allowDeposit: boolean;
  depositPercent: number;
  currency: string;
}

export type BookingType = 'ONLINE_PAYMENT' | 'MANUAL_CONFIRMATION';
export type PaymentType = 'FULL' | 'DEPOSIT' | 'ON_ARRIVAL';
export type OrderStatus =
  | 'CART'
  | 'PENDING_PAYMENT'
  | 'PENDING_CONFIRMATION'
  | 'PENDING_APPROVAL'
  | 'CONFIRMED'
  | 'PAID'
  | 'CANCELLED'
  | 'EXPIRED'
  | 'COMPLETED';
export type PaymentStatus =
  | 'UNPAID'
  | 'DEPOSIT_PAID'
  | 'PARTIALLY_PAID'
  | 'PAID'
  | 'REFUNDED'
  | 'FAILED';

export interface CreateOrderItem {
  type: 'ACCOMMODATION' | 'SERVICE';
  accommodationId?: string;
  serviceId?: string;
  startDate: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  guestsCount?: number;
  isUnlimitedTime?: boolean;
  durationMinutes?: number;
  optionIds?: string[];
}

export interface CreateOrderServiceDto {
  serviceId: string;
  date: string;
  slotStartTime?: string;
  slotEndTime?: string;
  isUnlimitedDay?: boolean;
  guestCount?: number;
  optionIds?: string[];
}

export interface CreateOrderDto {
  locationId: string;
  guestName: string;
  guestEmail?: string;
  guestPhone: string;
  notes?: string;
  bookingType: BookingType;
  paymentType: PaymentType;
  accommodationId?: string;
  checkInDate?: string;
  checkOutDate?: string;
  guestCount?: number;
  services?: CreateOrderServiceDto[];
  items?: CreateOrderItem[];
}

export interface CreateManualOrderDto {
  guestName: string;
  guestPhone: string;
  guestEmail?: string;
  notes?: string;
  accommodationId?: string;
  checkInDate?: string;
  checkOutDate?: string;
  guestCount?: number;
  serviceId?: string;
  serviceDate?: string;
  serviceTime?: string;
  totalPrice: number;
  paymentStatus?: 'PAID' | 'UNPAID';
  status?: 'CONFIRMED' | 'PENDING_CONFIRMATION';
}

export interface AddAdminOrderItemDto {
  serviceId?: string;
  name?: string;
  price?: number;
  startTime?: string;
  endTime?: string;
  customPrice?: number;
  guestCount?: number;
}

export interface OrderItem {
  id: string;
  orderId: string;
  type?: 'ACCOMMODATION' | 'SERVICE';
  accommodationId?: string | null;
  accommodation?: Accommodation | null;
  serviceId?: string | null;
  service?: Service | null;
  startDate?: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  guestsCount?: number;
  guestCount?: number;
  price: number;
  options?: any[];
  selectedOptions?: Array<{
    id: string;
    price: number;
    serviceOption?: ServiceOption;
  }>;
}

export interface OrderResponse {
  id: string;
  locationId?: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  bookingType?: BookingType;
  paymentType?: PaymentType;
  isDeposit?: boolean;
  totalPrice: number;
  depositAmount: number;
  publicToken?: string;
  cancellationSecretToken?: string;
  isSecretOwner?: boolean;
  refundStatus?: 'REQUESTED' | 'APPROVED' | 'REJECTED' | null;
  refundRequestedAt?: string | null;
  refundProcessedAt?: string | null;
  refundAmount?: number | null;
  refundReason?: string | null;
  refundHostNote?: string | null;
  expiresAt?: string;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  notes?: string;
  comment?: string;
  createdAt?: string;
  location?: Location;
  items?: OrderItem[];
}

export type Order = OrderResponse;

// Subscriptions
export interface SubscriptionPlan {
  tier: SubscriptionTier;
  name: string;
  priceMonthly: number;
  maxAccommodations: number;
  features: string[];
}

export interface MySubscriptionResponse {
  tier: SubscriptionTier;
  isExpired: boolean;
  expiresAt: string | null;
  daysRemaining: number;
  plan: SubscriptionPlan;
}

export interface CheckoutSubscriptionDto {
  tier: SubscriptionTier;
  periodMonths: number;
  provider: 'MOCK' | 'MONOBANK';
}

export interface SubscriptionInvoice {
  id: string;
  invoiceNumber?: string;
  tier: SubscriptionTier;
  periodMonths: number;
  amount: number;
  currency: string;
  status: 'UNPAID' | 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED';
  paymentUrl?: string;
  paidAt?: string | null;
  createdAt: string;
  user?: { id: string; name?: string; email: string };
}
