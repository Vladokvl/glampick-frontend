import { apiClient } from './apiClient';
import { CheckoutConfig, CreateOrderDto, OrderResponse } from '../types';
import { SHALASH_IDS } from '../mocks/demoData';

const DEMO_LOCATION_MAP: Record<string, string> = {
  'demo-carpathian-relax': SHALASH_IDS.location,
  'demo-forest-echo': SHALASH_IDS.location,
  'demo-mountain-whisper': SHALASH_IDS.location,
  '2b4e9440-7378-409b-b451-6b8c7529545a': SHALASH_IDS.location,
};

const DEMO_ACC_MAP: Record<string, string> = {
  'demo-dome-1': SHALASH_IDS.house1,
  '0aaadfc6-1d16-4eb2-987b-a6da76e7efcb': SHALASH_IDS.house1,
  'demo-dome-2': SHALASH_IDS.house2,
  '9b8de6c4-d6b5-440b-bd9b-5321969222f5': SHALASH_IDS.house2,
  'demo-chalet-1': SHALASH_IDS.house1,
  '71cc71f9-bc40-46df-97cf-b130601449d6': SHALASH_IDS.house1,
};

const DEMO_SRV_MAP: Record<string, string> = {
  'srv-addon-chan': SHALASH_IDS.chan1,
  'demo-chan-1': SHALASH_IDS.chan1,
  'b59757d4-ff73-4ee6-a065-d4ee17b5bf4f': SHALASH_IDS.chan1,
  'srv-addon-sauna': SHALASH_IDS.jacuzzi2,
  '4becab93-6395-4d87-b1bd-af1b1fc72f00': SHALASH_IDS.jacuzzi2,
  'srv-addon-bbq': SHALASH_IDS.chan1,
  '75dcc7f8-d087-4f81-8bd5-80f59d68abdb': SHALASH_IDS.chan1,
};

const DEMO_OPT_MAP: Record<string, string> = {
  'opt-chan-1': '66666666-6666-4666-8666-666666666101',
  '860f1f13-db4d-4fa1-90fd-d0694f58bf1d': '66666666-6666-4666-8666-666666666101',
  'opt-chan-2': '66666666-6666-4666-8666-666666666106',
  '7adbb140-67d1-4fd1-ba29-36ec5ba90618': '66666666-6666-4666-8666-666666666106',
  'opt-sauna-1': '66666666-6666-4666-8666-666666666301',
  'eff55d97-d594-4973-9c9e-5412af289d73': '66666666-6666-4666-8666-666666666301',
};

const normalizeOrderResponse = (raw: any): OrderResponse => ({
  ...raw,
  id: raw.id || raw.orderId,
  orderId: raw.orderId || raw.id,
  totalPrice: Number(raw.totalPrice ?? 0),
  depositAmount: raw.depositAmount != null ? Number(raw.depositAmount) : undefined,
  items: (raw.items || []).map((item: any) => ({
    ...item,
    type: item.accommodationId ? 'ACCOMMODATION' : 'SERVICE',
    startDate: item.startDate || item.startTime,
    endDate: item.endDate || item.endTime,
    guestsCount: item.guestsCount ?? item.guestCount ?? 1,
    price: Number(item.price ?? 0),
    selectedOptions: (item.selectedOptions || []).map((opt: any) => ({
      ...opt,
      price: Number(opt.price ?? 0),
      option: opt.option || opt.serviceOption,
    })),
  })),
});

export const ordersApi = {
  // 4.1. Конфігурація чекауту локації
  getCheckoutConfig: async (locationId: string): Promise<CheckoutConfig> => {
    const resolvedLocationId = DEMO_LOCATION_MAP[locationId] || locationId;
    const res = await apiClient.get<CheckoutConfig>(
      `/orders/checkout-config/${resolvedLocationId}`
    );
    return res.data;
  },

  // 4.2. Створення замовлення
  createOrder: async (dto: CreateOrderDto): Promise<OrderResponse> => {
    const resolvedLocationId = DEMO_LOCATION_MAP[dto.locationId] || dto.locationId;

    let accommodationId = dto.accommodationId;
    let checkInDate = dto.checkInDate;
    let checkOutDate = dto.checkOutDate;
    let guestCount = dto.guestCount;
    const servicesList = [...(dto.services || [])];

    if (dto.items && dto.items.length > 0) {
      for (const item of dto.items) {
        if (item.type === 'ACCOMMODATION' && item.accommodationId) {
          accommodationId = item.accommodationId;
          checkInDate = item.startDate?.split('T')[0];
          checkOutDate = item.endDate?.split('T')[0];
          guestCount = item.guestsCount ?? 1;
        } else if (item.type === 'SERVICE' && item.serviceId) {
          const rawStart = item.startDate || checkInDate || new Date().toISOString().split('T')[0];
          const datePart = rawStart.split('T')[0];
          const timePart = rawStart.includes('T') ? rawStart.split('T')[1]?.slice(0, 5) : undefined;
          const endTimePart = item.endDate?.includes('T')
            ? item.endDate.split('T')[1]?.slice(0, 5)
            : undefined;
          servicesList.push({
            serviceId: item.serviceId,
            date: datePart,
            ...(timePart && timePart !== '00:00' ? { slotStartTime: timePart } : {}),
            ...(endTimePart && endTimePart !== '00:00' ? { slotEndTime: endTimePart } : {}),
            isUnlimitedDay: Boolean(item.isUnlimitedTime),
            guestCount: item.guestsCount ?? guestCount ?? 1,
            optionIds: item.optionIds || [],
          });
        }
      }
    }

    const resolvedAccId = accommodationId
      ? DEMO_ACC_MAP[accommodationId] || accommodationId
      : undefined;

    const normalizedServices = servicesList.map((s) => ({
      serviceId: DEMO_SRV_MAP[s.serviceId] || s.serviceId,
      date: s.date.split('T')[0],
      slotStartTime: s.slotStartTime || '18:00',
      ...(s.slotEndTime ? { slotEndTime: s.slotEndTime } : {}),
      isUnlimitedDay: Boolean(s.isUnlimitedDay),
      guestCount: Number(s.guestCount ?? guestCount ?? 1),
      optionIds: (s.optionIds || [])
        .map((optId: string) => DEMO_OPT_MAP[optId] || optId)
        .filter(Boolean),
    }));

    const backendPayload: Record<string, any> = {
      locationId: resolvedLocationId,
      bookingType: dto.bookingType,
      paymentType: dto.paymentType || 'FULL',
      guestName: dto.guestName.trim(),
      guestEmail: (dto.guestEmail || '').trim(),
      guestPhone: dto.guestPhone.trim(),
      ...(dto.notes ? { notes: dto.notes.trim() } : {}),
      ...(resolvedAccId
        ? {
            accommodationId: resolvedAccId,
            checkInDate: checkInDate?.split('T')[0],
            checkOutDate: checkOutDate?.split('T')[0],
            guestCount: Number(guestCount ?? 1),
          }
        : {}),
      ...(normalizedServices.length > 0 ? { services: normalizedServices } : {}),
    };

    const res = await apiClient.post<any>('/orders', backendPayload);
    return normalizeOrderResponse(res.data);
  },

  // 4.3. Отримання замовлення за секретним токеном (електронний квиток)
  getOrderByToken: async (token: string): Promise<OrderResponse> => {
    const res = await apiClient.get<any>(`/orders/track/${token}`);
    return normalizeOrderResponse(res.data);
  },

  // 4.4. Дозамовлення послуги (чану/джакузі) гостем за токеном квитка
  addServiceItemByToken: async (
    token: string,
    dto: {
      serviceId: string;
      date: string;
      slotStartTime?: string;
      slotEndTime?: string;
      durationMinutes?: number;
      isUnlimitedDay?: boolean;
      guestCount?: number;
      optionIds?: string[];
    }
  ): Promise<OrderResponse> => {
    const res = await apiClient.post<any>(`/orders/track/${token}/items`, dto);
    return normalizeOrderResponse(res.data);
  },

  // 4.5. Самостійне скасування гостем або подача запиту на повернення коштів
  cancelOrderByToken: async (
    token: string,
    cancellationSecret?: string,
    reason?: string
  ): Promise<{ success: boolean; message: string; isRefundRequest?: boolean }> => {
    const res = await apiClient.post<any>('/orders/cancel', {
      token,
      cancellationSecret,
      reason,
    });
    return res.data;
  },
};
