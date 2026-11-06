import { apiClient } from './apiClient';
import {
  OrderResponse,
  Location,
  CreateLocationDto,
  UpdateLocationDto,
  Accommodation,
  CreateAccommodationDto,
  UpdateAccommodationDto,
  AccommodationServiceLink,
  LinkServiceDto,
  Service,
  CreateServiceDto,
  UpdateServiceDto,
  ServiceOption,
  CreateServiceOptionDto,
  PricingTemplate,
  CreatePricingTemplateDto,
  SeasonalRate,
  CreateSeasonalRateDto,
  DiscountRule,
  CreateDiscountRuleDto,
  BlackoutDate,
  CreateBlackoutDateDto,
  SharedAsset,
  AddAdminOrderItemDto,
  CreateManualOrderDto,
} from '../types';

const normalizeAccommodation = (acc: any): Accommodation => ({
  ...acc,
  pricePerNight: Number(acc.pricePerNight ?? acc.pricingTemplate?.pricePerNight ?? 0),
  weekendPrice:
    acc.weekendPrice != null
      ? Number(acc.weekendPrice)
      : acc.pricingTemplate?.weekendPrice != null
      ? Number(acc.pricingTemplate.weekendPrice)
      : undefined,
  extraGuestFee: Number(acc.extraGuestFee ?? acc.pricingTemplate?.extraGuestFee ?? 0),
  services: Array.isArray(acc.services)
    ? acc.services.map((link: any) => ({
        ...link,
        specialPrice: link.specialPrice != null ? Number(link.specialPrice) : null,
        service: link.service
          ? {
              ...link.service,
              price: Number(link.service.price ?? link.service.basePrice ?? 0),
              basePrice: Number(link.service.basePrice ?? link.service.price ?? 0),
            }
          : undefined,
      }))
    : acc.services,
});

const normalizeService = (srv: any): Service => ({
  ...srv,
  price: Number(srv.price ?? srv.basePrice ?? 0),
  basePrice: Number(srv.basePrice ?? srv.price ?? 0),
  pricePerExtraHour: Number(srv.pricePerExtraHour ?? 0),
  options: (srv.options || []).map((o: any) => ({
    ...o,
    price: Number(o.price ?? 0),
  })),
});

const sanitizeLocationDto = (dto: any) => {
  const payload: Record<string, any> = {};
  const allowed = [
    'name',
    'description',
    'address',
    'city',
    'phone',
    'images',
    'isPublished',
    'timezone',
    'currency',
    'workStartHour',
    'workEndHour',
    'maxDaysInAdvance',
    'allowManualBooking',
    'allowDeposit',
    'depositPercent',
    'freeCancellationHours',
    'cancellationPolicyText',
    'paymentMerchantToken',
  ];
  for (const key of allowed) {
    if (dto[key] !== undefined && dto[key] !== null) {
      payload[key] = dto[key];
    }
  }
  return payload;
};

const sanitizeAccommodationDto = (dto: any) => {
  const payload: Record<string, any> = {};
  if (dto.name !== undefined) payload.name = dto.name;
  if (dto.description !== undefined) payload.description = dto.description;
  if (dto.images !== undefined || dto.imageUrls !== undefined) {
    payload.images = dto.images ?? dto.imageUrls;
  }
  if (dto.area !== undefined && dto.area !== null && dto.area !== '') {
    payload.area = Number(dto.area);
  }
  if (dto.bedrooms !== undefined && dto.bedrooms !== null && dto.bedrooms !== '') {
    payload.bedrooms = Number(dto.bedrooms);
  }
  if (dto.pricingTemplateId) {
    payload.pricingTemplateId = dto.pricingTemplateId;
  }
  const pricePerNight = dto.pricePerNight ?? dto.basePrice;
  if (pricePerNight !== undefined && pricePerNight !== null && pricePerNight !== '') {
    payload.pricePerNight = Number(pricePerNight);
  }
  if (dto.weekendPrice !== undefined && dto.weekendPrice !== null && dto.weekendPrice !== '') {
    payload.weekendPrice = Number(dto.weekendPrice);
  }
  const capacityIncluded = dto.capacityIncluded ?? dto.capacity;
  if (capacityIncluded !== undefined && capacityIncluded !== null && capacityIncluded !== '') {
    payload.capacityIncluded = Number(capacityIncluded);
  }
  const capacityMax = dto.capacityMax ?? dto.capacity;
  if (capacityMax !== undefined && capacityMax !== null && capacityMax !== '') {
    payload.capacityMax = Number(capacityMax);
  }
  if (dto.extraGuestFee !== undefined && dto.extraGuestFee !== null && dto.extraGuestFee !== '') {
    payload.extraGuestFee = Number(dto.extraGuestFee);
  }
  if (dto.sharedAssetId) {
    payload.sharedAssetId = dto.sharedAssetId;
  }
  if (dto.checkInTime) payload.checkInTime = dto.checkInTime;
  if (dto.checkOutTime) payload.checkOutTime = dto.checkOutTime;
  if (dto.cleaningBufferMin !== undefined && dto.cleaningBufferMin !== null) {
    payload.cleaningBufferMin = Number(dto.cleaningBufferMin);
  }
  if (dto.minNights !== undefined && dto.minNights !== null) {
    payload.minNights = Number(dto.minNights);
  }
  if (dto.minNoticeHours !== undefined && dto.minNoticeHours !== null) {
    payload.minNoticeHours = Number(dto.minNoticeHours);
  }
  if (dto.isActive !== undefined) payload.isActive = Boolean(dto.isActive);
  return payload;
};

const sanitizeServiceDto = (dto: any) => {
  const payload: Record<string, any> = {};
  if (dto.category) payload.category = dto.category;
  if (dto.name !== undefined) payload.name = dto.name;
  if (dto.description !== undefined) payload.description = dto.description;
  if (dto.images !== undefined || dto.imageUrls !== undefined) {
    payload.images = dto.images ?? dto.imageUrls;
  }
  if (dto.pricingTemplateId) payload.pricingTemplateId = dto.pricingTemplateId;
  const basePrice = dto.basePrice ?? dto.price;
  if (basePrice !== undefined && basePrice !== null && basePrice !== '') {
    payload.basePrice = Number(basePrice);
  }
  if (dto.durationMinutes !== undefined && dto.durationMinutes !== null) {
    payload.durationMinutes = Number(dto.durationMinutes);
  }
  if (dto.pricePerExtraHour !== undefined && dto.pricePerExtraHour !== null) {
    payload.pricePerExtraHour = Number(dto.pricePerExtraHour);
  }
  const capacityMax = dto.capacityMax ?? dto.capacity;
  if (capacityMax !== undefined && capacityMax !== null) {
    payload.capacityMax = Number(capacityMax);
  }
  if (dto.sharedAssetId) {
    payload.sharedAssetId = dto.sharedAssetId;
  }
  if (dto.bufferBeforeMin !== undefined && dto.bufferBeforeMin !== null) {
    payload.bufferBeforeMin = Number(dto.bufferBeforeMin);
  }
  if (dto.bufferAfterMin !== undefined && dto.bufferAfterMin !== null) {
    payload.bufferAfterMin = Number(dto.bufferAfterMin);
  }
  if (dto.minNoticeHours !== undefined && dto.minNoticeHours !== null) {
    payload.minNoticeHours = Number(dto.minNoticeHours);
  }
  if (dto.slotMode) payload.slotMode = dto.slotMode;
  if (dto.slotStepMinutes !== undefined && dto.slotStepMinutes !== null) {
    payload.slotStepMinutes = Number(dto.slotStepMinutes);
  }
  if (Array.isArray(dto.fixedSlotTimes)) {
    payload.fixedSlotTimes = dto.fixedSlotTimes;
  }
  if (dto.autoCreateSharedAsset !== undefined) {
    payload.autoCreateSharedAsset = Boolean(dto.autoCreateSharedAsset);
  }
  if (dto.isStandalone !== undefined) payload.isStandalone = Boolean(dto.isStandalone);
  if (dto.isActive !== undefined) payload.isActive = Boolean(dto.isActive);
  return payload;
};

const sanitizeServiceOptionDto = (dto: any) => {
  const payload: Record<string, any> = {};
  if (dto.name !== undefined) payload.name = String(dto.name).trim();
  if (dto.price !== undefined && dto.price !== null) payload.price = Number(dto.price);
  if (dto.isRequired !== undefined) payload.isRequired = Boolean(dto.isRequired);
  if (dto.isActive !== undefined) payload.isActive = Boolean(dto.isActive);
  return payload;
};

const sanitizePricingTemplateDto = (dto: any) => {
  const payload: Record<string, any> = {};
  if (dto.name !== undefined) payload.name = String(dto.name).trim();
  const pricePerNight = dto.pricePerNight ?? dto.basePrice;
  if (pricePerNight !== undefined && pricePerNight !== null) {
    payload.pricePerNight = Number(pricePerNight);
  }
  if (dto.weekendPrice !== undefined && dto.weekendPrice !== null && dto.weekendPrice !== '') {
    payload.weekendPrice = Number(dto.weekendPrice);
  }
  if (dto.capacityIncluded !== undefined && dto.capacityIncluded !== null) {
    payload.capacityIncluded = Number(dto.capacityIncluded);
  }
  if (dto.extraGuestFee !== undefined && dto.extraGuestFee !== null) {
    payload.extraGuestFee = Number(dto.extraGuestFee);
  }
  return payload;
};

export const adminApi = {
  // ─── 1. Локації (Locations) ─────────────────────────────
  getMyLocations: async (): Promise<Location[]> => {
    const res = await apiClient.get<Location[]>('/locations');
    return res.data;
  },

  getLocationById: async (locationId: string): Promise<Location> => {
    const res = await apiClient.get<Location>(`/locations/${locationId}`);
    return res.data;
  },

  createLocation: async (dto: CreateLocationDto): Promise<Location> => {
    const res = await apiClient.post<Location>('/locations', sanitizeLocationDto(dto));
    return res.data;
  },

  updateLocation: async (locationId: string, dto: UpdateLocationDto): Promise<Location> => {
    const res = await apiClient.patch<Location>(
      `/locations/${locationId}`,
      sanitizeLocationDto(dto)
    );
    return res.data;
  },

  deleteLocation: async (locationId: string): Promise<void> => {
    await apiClient.delete(`/locations/${locationId}`);
  },

  updateLocationSettings: async (
    locationId: string,
    data: {
      paymentMerchantToken?: string;
      allowManualBooking?: boolean;
      allowDeposit?: boolean;
      depositPercent?: number;
    }
  ): Promise<Location> => {
    const res = await apiClient.patch<Location>(
      `/locations/${locationId}`,
      sanitizeLocationDto(data)
    );
    return res.data;
  },

  // ─── 2. Будиночки (Accommodations) ──────────────────────
  getAccommodations: async (locationId: string): Promise<Accommodation[]> => {
    const res = await apiClient.get<any[]>(`/locations/${locationId}/accommodations`);
    return (res.data || []).map(normalizeAccommodation);
  },

  getAccommodation: async (id: string): Promise<Accommodation> => {
    const res = await apiClient.get<any>(`/accommodations/${id}`);
    return normalizeAccommodation(res.data);
  },

  createAccommodation: async (
    locationId: string,
    dto: CreateAccommodationDto
  ): Promise<Accommodation> => {
    const res = await apiClient.post<any>(
      `/locations/${locationId}/accommodations`,
      sanitizeAccommodationDto(dto)
    );
    return normalizeAccommodation(res.data);
  },

  updateAccommodation: async (
    id: string,
    dto: UpdateAccommodationDto
  ): Promise<Accommodation> => {
    const res = await apiClient.patch<any>(
      `/accommodations/${id}`,
      sanitizeAccommodationDto(dto)
    );
    return normalizeAccommodation(res.data);
  },

  deleteAccommodation: async (id: string): Promise<void> => {
    await apiClient.delete(`/accommodations/${id}`);
  },

  // ─── 3. Зв'язок Будиночок ↔ Послуга (Add-ons) ────────────
  getAccommodationServices: async (
    accommodationId: string
  ): Promise<AccommodationServiceLink[]> => {
    const res = await apiClient.get<AccommodationServiceLink[]>(
      `/accommodations/${accommodationId}/services`
    );
    return (res.data || []).map((link: any) => ({
      ...link,
      specialPrice: link.specialPrice != null ? Number(link.specialPrice) : null,
      service: link.service ? normalizeService(link.service) : undefined,
    }));
  },

  linkServiceToAccommodation: async (
    accommodationId: string,
    serviceIdOrDto: string | (LinkServiceDto & { serviceId: string }),
    maybeDto?: LinkServiceDto
  ): Promise<AccommodationServiceLink> => {
    const serviceId = typeof serviceIdOrDto === 'string' ? serviceIdOrDto : serviceIdOrDto.serviceId;
    const raw: LinkServiceDto =
      typeof serviceIdOrDto === 'string' ? maybeDto || {} : serviceIdOrDto;
    const dto: LinkServiceDto = {
      specialPrice: raw.specialPrice,
      isFreeWithStay: raw.isFreeWithStay ?? raw.isIncluded,
      isExclusiveToGuests: raw.isExclusiveToGuests,
      isUnlimitedTime: raw.isUnlimitedTime,
    };
    const res = await apiClient.post<AccommodationServiceLink>(
      `/accommodations/${accommodationId}/services/${serviceId}`,
      dto
    );
    return res.data;
  },

  updateAccommodationServiceLink: async (
    linkId: string,
    dto: Partial<LinkServiceDto>
  ): Promise<AccommodationServiceLink> => {
    const clean: Record<string, any> = {};
    if (dto.specialPrice !== undefined) clean.specialPrice = dto.specialPrice;
    if (dto.isFreeWithStay !== undefined || dto.isIncluded !== undefined) {
      clean.isFreeWithStay = dto.isFreeWithStay ?? dto.isIncluded;
    }
    if (dto.isExclusiveToGuests !== undefined) clean.isExclusiveToGuests = dto.isExclusiveToGuests;
    if (dto.isUnlimitedTime !== undefined) clean.isUnlimitedTime = dto.isUnlimitedTime;
    const res = await apiClient.patch<AccommodationServiceLink>(
      `/accommodation-services/${linkId}`,
      clean
    );
    return res.data;
  },

  unlinkServiceFromAccommodation: async (linkId: string): Promise<void> => {
    await apiClient.delete(`/accommodation-services/${linkId}`);
  },

  // ─── 4. Послуги та Опції (Services & Options) ───────────
  getServices: async (locationId: string): Promise<Service[]> => {
    const res = await apiClient.get<any[]>(`/locations/${locationId}/services`);
    return (res.data || []).map(normalizeService);
  },

  getService: async (id: string): Promise<Service> => {
    const res = await apiClient.get<any>(`/services/${id}`);
    return normalizeService(res.data);
  },

  createService: async (locationId: string, dto: CreateServiceDto): Promise<Service> => {
    const res = await apiClient.post<any>(
      `/locations/${locationId}/services`,
      sanitizeServiceDto(dto)
    );
    return normalizeService(res.data);
  },

  updateService: async (id: string, dto: UpdateServiceDto): Promise<Service> => {
    const res = await apiClient.patch<any>(`/services/${id}`, sanitizeServiceDto(dto));
    return normalizeService(res.data);
  },

  deleteService: async (id: string): Promise<void> => {
    await apiClient.delete(`/services/${id}`);
  },

  addServiceOption: async (
    serviceId: string,
    dto: CreateServiceOptionDto
  ): Promise<ServiceOption> => {
    const res = await apiClient.post<any>(
      `/services/${serviceId}/options`,
      sanitizeServiceOptionDto(dto)
    );
    return { ...res.data, price: Number(res.data.price ?? 0) };
  },

  createServiceOption: async (
    serviceId: string,
    dto: CreateServiceOptionDto
  ): Promise<ServiceOption> => {
    const res = await apiClient.post<any>(
      `/services/${serviceId}/options`,
      sanitizeServiceOptionDto(dto)
    );
    return { ...res.data, price: Number(res.data.price ?? 0) };
  },

  updateServiceOption: async (
    optionId: string,
    dto: Partial<CreateServiceOptionDto>
  ): Promise<ServiceOption> => {
    const res = await apiClient.patch<any>(
      `/services/options/${optionId}`,
      sanitizeServiceOptionDto(dto)
    );
    return { ...res.data, price: Number(res.data.price ?? 0) };
  },

  deleteServiceOption: async (optionId: string): Promise<void> => {
    await apiClient.delete(`/services/options/${optionId}`);
  },

  // ─── 5. Шаблони цін (Pricing Templates) ─────────────────
  getPricingTemplates: async (locationId: string): Promise<PricingTemplate[]> => {
    const res = await apiClient.get<any[]>(`/locations/${locationId}/pricing-templates`);
    return (res.data || []).map((t) => ({
      ...t,
      pricePerNight: Number(t.pricePerNight ?? 0),
      weekendPrice: t.weekendPrice != null ? Number(t.weekendPrice) : null,
      extraGuestFee: Number(t.extraGuestFee ?? 0),
    }));
  },

  createPricingTemplate: async (
    locationId: string,
    dto: CreatePricingTemplateDto
  ): Promise<PricingTemplate> => {
    const res = await apiClient.post<any>(
      `/locations/${locationId}/pricing-templates`,
      sanitizePricingTemplateDto(dto)
    );
    return {
      ...res.data,
      pricePerNight: Number(res.data.pricePerNight ?? 0),
      weekendPrice: res.data.weekendPrice != null ? Number(res.data.weekendPrice) : null,
      extraGuestFee: Number(res.data.extraGuestFee ?? 0),
    };
  },

  updatePricingTemplate: async (
    id: string,
    dto: Partial<CreatePricingTemplateDto>
  ): Promise<PricingTemplate> => {
    const res = await apiClient.patch<any>(
      `/pricing-templates/${id}`,
      sanitizePricingTemplateDto(dto)
    );
    return {
      ...res.data,
      pricePerNight: Number(res.data.pricePerNight ?? 0),
      weekendPrice: res.data.weekendPrice != null ? Number(res.data.weekendPrice) : null,
      extraGuestFee: Number(res.data.extraGuestFee ?? 0),
    };
  },

  deletePricingTemplate: async (id: string): Promise<void> => {
    await apiClient.delete(`/pricing-templates/${id}`);
  },

  // ─── 6. Сезони, Знижки, Блекаути (Special Rules) ────────
  getSeasonalRates: async (locationId: string): Promise<SeasonalRate[]> => {
    const res = await apiClient.get<any[]>(`/locations/${locationId}/seasonal-rates`);
    return (res.data || []).map((s) => ({
      ...s,
      pricePerNight: Number(s.pricePerNight ?? 0),
      weekendPrice: s.weekendPrice != null ? Number(s.weekendPrice) : null,
    }));
  },

  createSeasonalRate: async (
    locationIdOrDto: string | (CreateSeasonalRateDto & { locationId: string }),
    maybeDto?: CreateSeasonalRateDto
  ): Promise<SeasonalRate> => {
    const locationId = typeof locationIdOrDto === 'string' ? locationIdOrDto : locationIdOrDto.locationId;
    const raw: any =
      typeof locationIdOrDto === 'string'
        ? (maybeDto as CreateSeasonalRateDto)
        : locationIdOrDto;
    const payload: Record<string, any> = {
      name: String(raw.name || '').trim(),
      startDate: raw.startDate,
      endDate: raw.endDate,
      pricePerNight: Number(raw.pricePerNight ?? raw.basePrice ?? 0),
    };
    if (raw.templateId) payload.templateId = raw.templateId;
    if (raw.accommodationId) payload.accommodationId = raw.accommodationId;
    if (raw.serviceId) payload.serviceId = raw.serviceId;
    if (raw.weekendPrice !== undefined && raw.weekendPrice !== null && raw.weekendPrice !== '') {
      payload.weekendPrice = Number(raw.weekendPrice);
    }
    if (raw.minStayNights !== undefined && raw.minStayNights !== null && raw.minStayNights !== '') {
      payload.minStayNights = Number(raw.minStayNights);
    }
    const res = await apiClient.post<any>(`/locations/${locationId}/seasonal-rates`, payload);
    return {
      ...res.data,
      pricePerNight: Number(res.data.pricePerNight ?? 0),
      weekendPrice: res.data.weekendPrice != null ? Number(res.data.weekendPrice) : null,
    };
  },

  deleteSeasonalRate: async (id: string): Promise<void> => {
    await apiClient.delete(`/seasonal-rates/${id}`);
  },

  getDiscountRules: async (locationId: string): Promise<DiscountRule[]> => {
    const res = await apiClient.get<DiscountRule[]>(`/locations/${locationId}/discounts`);
    return res.data;
  },

  createDiscountRule: async (
    locationIdOrDto: string | (CreateDiscountRuleDto & { locationId: string }),
    maybeDto?: CreateDiscountRuleDto
  ): Promise<DiscountRule> => {
    const locationId = typeof locationIdOrDto === 'string' ? locationIdOrDto : locationIdOrDto.locationId;
    const raw: any =
      typeof locationIdOrDto === 'string'
        ? (maybeDto as CreateDiscountRuleDto)
        : locationIdOrDto;
    const payload: Record<string, any> = {
      name: String(raw.name || '').trim(),
      type: raw.type,
      discountPercent: Number(raw.discountPercent ?? raw.percent ?? 1),
      thresholdValue: Number(raw.thresholdValue ?? raw.minNights ?? 1),
    };
    if (raw.isActive !== undefined) payload.isActive = Boolean(raw.isActive);
    const res = await apiClient.post<DiscountRule>(
      `/locations/${locationId}/discounts`,
      payload
    );
    return res.data;
  },

  deleteDiscountRule: async (id: string): Promise<void> => {
    await apiClient.delete(`/discounts/${id}`);
  },

  getBlackoutDates: async (locationId: string): Promise<BlackoutDate[]> => {
    const res = await apiClient.get<BlackoutDate[]>(`/locations/${locationId}/blackout-dates`);
    return res.data;
  },

  createBlackoutDate: async (
    locationIdOrDto: string | (CreateBlackoutDateDto & { locationId: string }),
    maybeDto?: CreateBlackoutDateDto
  ): Promise<BlackoutDate> => {
    const locationId = typeof locationIdOrDto === 'string' ? locationIdOrDto : locationIdOrDto.locationId;
    const raw: any =
      typeof locationIdOrDto === 'string'
        ? (maybeDto as CreateBlackoutDateDto)
        : locationIdOrDto;
    const payload: Record<string, any> = {
      reason: String(raw.reason || '').trim(),
      startDate: raw.startDate,
      endDate: raw.endDate,
    };
    if (raw.accommodationId) payload.accommodationId = raw.accommodationId;
    if (raw.serviceId) payload.serviceId = raw.serviceId;
    const res = await apiClient.post<BlackoutDate>(
      `/locations/${locationId}/blackout-dates`,
      payload
    );
    return res.data;
  },

  deleteBlackoutDate: async (id: string): Promise<void> => {
    await apiClient.delete(`/blackout-dates/${id}`);
  },

  // ─── 7. Спільне обладнання (Shared Assets) ──────────────
  getSharedAssets: async (locationId: string): Promise<SharedAsset[]> => {
    const res = await apiClient.get<SharedAsset[]>(`/locations/${locationId}/shared-assets`);
    return res.data;
  },

  createSharedAsset: async (locationId: string, name: string): Promise<SharedAsset> => {
    const res = await apiClient.post<SharedAsset>(`/locations/${locationId}/shared-assets`, {
      name,
    });
    return res.data;
  },

  updateSharedAsset: async (id: string, name: string): Promise<SharedAsset> => {
    const res = await apiClient.patch<SharedAsset>(`/shared-assets/${id}`, { name });
    return res.data;
  },

  deleteSharedAsset: async (id: string): Promise<void> => {
    await apiClient.delete(`/shared-assets/${id}`);
  },

  // ─── 8. Керування замовленнями (Admin Orders) ───────────
  getLocationOrders: async (
    locationId: string,
    params?: { status?: string; startDate?: string; endDate?: string }
  ): Promise<OrderResponse[]> => {
    const res = await apiClient.get<any[]>(
      `/locations/${locationId}/admin/orders`,
      { params }
    );
    return (res.data || []).map((o) => ({
      ...o,
      totalPrice: Number(o.totalPrice ?? 0),
      depositAmount: Number(o.depositAmount ?? 0),
      items: (o.items || []).map((item: any) => ({
        ...item,
        price: Number(item.price ?? 0),
        startDate: item.startDate || item.startTime,
        endDate: item.endDate || item.endTime,
        guestsCount: item.guestsCount ?? item.guestCount ?? 1,
      })),
    }));
  },

  getOrdersByLocation: async (
    locationId: string,
    params?: { status?: string; startDate?: string; endDate?: string }
  ): Promise<OrderResponse[]> => {
    const res = await apiClient.get<any[]>(
      `/locations/${locationId}/admin/orders`,
      { params }
    );
    return (res.data || []).map((o) => ({
      ...o,
      totalPrice: Number(o.totalPrice ?? 0),
      depositAmount: Number(o.depositAmount ?? 0),
      items: (o.items || []).map((item: any) => ({
        ...item,
        price: Number(item.price ?? 0),
        startDate: item.startDate || item.startTime,
        endDate: item.endDate || item.endTime,
        guestsCount: item.guestsCount ?? item.guestCount ?? 1,
      })),
    }));
  },

  getOrder: async (orderId: string): Promise<OrderResponse> => {
    const res = await apiClient.get<any>(`/admin/orders/${orderId}`);
    const o = res.data;
    return {
      ...o,
      totalPrice: Number(o.totalPrice ?? 0),
      depositAmount: Number(o.depositAmount ?? 0),
      items: (o.items || []).map((item: any) => ({
        ...item,
        price: Number(item.price ?? 0),
        startDate: item.startDate || item.startTime,
        endDate: item.endDate || item.endTime,
        guestsCount: item.guestsCount ?? item.guestCount ?? 1,
      })),
    };
  },

  confirmOrder: async (orderId: string): Promise<OrderResponse> => {
    const res = await apiClient.patch<OrderResponse>(`/admin/orders/${orderId}/confirm`);
    return res.data;
  },

  markOrderPaid: async (orderId: string): Promise<OrderResponse> => {
    const res = await apiClient.patch<OrderResponse>(`/admin/orders/${orderId}/mark-paid`);
    return res.data;
  },

  cancelOrder: async (orderId: string): Promise<OrderResponse> => {
    const res = await apiClient.patch<OrderResponse>(`/admin/orders/${orderId}/cancel`);
    return res.data;
  },

  approveRefund: async (orderId: string): Promise<OrderResponse> => {
    const res = await apiClient.patch<OrderResponse>(`/admin/orders/${orderId}/refund/approve`);
    return res.data;
  },

  rejectRefund: async (orderId: string, note?: string): Promise<OrderResponse> => {
    const res = await apiClient.patch<OrderResponse>(`/admin/orders/${orderId}/refund/reject`, { note });
    return res.data;
  },

  createManualOrder: async (locationId: string, dto: CreateManualOrderDto): Promise<OrderResponse> => {
    const res = await apiClient.post<OrderResponse>(`/locations/${locationId}/admin/orders`, dto);
    return res.data;
  },

  addOrderItem: async (orderId: string, item: AddAdminOrderItemDto): Promise<OrderResponse> => {
    const res = await apiClient.post<OrderResponse>(`/admin/orders/${orderId}/items`, item);
    return res.data;
  },

  // ─── 9. Завантаження фотографій (Uploads) ───────────────
  uploadImage: async (
    file: File,
    folder: 'locations' | 'accommodations' | 'services' | 'general' = 'general'
  ): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post<any>(`/uploads/image?folder=${folder}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const url = res.data?.url || (typeof res.data === 'string' ? res.data : '');
    return { url };
  },

  uploadImages: async (
    files: File[],
    folder: 'locations' | 'accommodations' | 'services' | 'general' = 'general'
  ): Promise<{ urls: string[] }> => {
    const formData = new FormData();
    files.forEach((f) => formData.append('files', f));
    const res = await apiClient.post<any>(
      `/uploads/images?folder=${folder}`,
      formData,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
      }
    );
    if (Array.isArray(res.data)) {
      return {
        urls: res.data
          .map((item: any) => (typeof item === 'string' ? item : item?.url))
          .filter(Boolean),
      };
    }
    if (Array.isArray(res.data?.urls)) {
      return { urls: res.data.urls };
    }
    return { urls: [] };
  },

  deleteUpload: async (url: string): Promise<void> => {
    await apiClient.delete('/uploads', { data: { url } });
  },
};
