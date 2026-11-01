import { apiClient } from './apiClient';
import { AccommodationCalendarResponse, ServiceSlotsResponse, Accommodation, CalendarDay, ServiceSlot } from '../types';
import { SHALASH_IDS } from '../mocks/demoData';

const DEMO_ID_MAP: Record<string, string> = {
  'demo-carpathian-relax': SHALASH_IDS.location,
  '2b4e9440-7378-409b-b451-6b8c7529545a': SHALASH_IDS.location,
  'demo-dome-1': SHALASH_IDS.house1,
  '0aaadfc6-1d16-4eb2-987b-a6da76e7efcb': SHALASH_IDS.house1,
  'demo-dome-2': SHALASH_IDS.house2,
  '9b8de6c4-d6b5-440b-bd9b-5321969222f5': SHALASH_IDS.house2,
  '71cc71f9-bc40-46df-97cf-b130601449d6': SHALASH_IDS.house1,
  'demo-chan-1': SHALASH_IDS.chan1,
  'srv-addon-chan': SHALASH_IDS.chan1,
  'b59757d4-ff73-4ee6-a065-d4ee17b5bf4f': SHALASH_IDS.chan1,
  'srv-addon-sauna': SHALASH_IDS.jacuzzi2,
  '4becab93-6395-4d87-b1bd-af1b1fc72f00': SHALASH_IDS.jacuzzi2,
};

const resolveId = (id: string) => DEMO_ID_MAP[id] || id;

export const availabilityApi = {
  // 2.1. Календар зайнятості котеджу на місяць
  getAccommodationCalendar: async (
    accommodationId: string,
    year: number,
    month: number
  ): Promise<AccommodationCalendarResponse> => {
    const resolvedId = resolveId(accommodationId);
    const res = await apiClient.get<any>(
      '/availability/accommodation-calendar',
      {
        params: { accommodationId: resolvedId, year, month },
      }
    );
    const data = res.data;
    const days: CalendarDay[] = Array.isArray(data) ? data : (data?.days || []);
    return {
      accommodationId: resolvedId,
      year,
      month,
      days,
    };
  },

  // 2.2. Календар зайнятості послуги на місяць (чан / баня)
  getServiceCalendar: async (
    serviceId: string,
    year: number,
    month: number
  ): Promise<CalendarDay[]> => {
    const resolvedId = resolveId(serviceId);
    const res = await apiClient.get<any>(
      '/availability/service-calendar',
      {
        params: { serviceId: resolvedId, year, month },
      }
    );
    const data = res.data;
    return Array.isArray(data) ? data : (data?.days || []);
  },

  // 2.3. Погодинні слоти послуги на день (чан / сауна)
  getServiceSlots: async (
    serviceId: string,
    date: string, // YYYY-MM-DD
    durationMinutes?: number
  ): Promise<ServiceSlotsResponse> => {
    const resolvedId = resolveId(serviceId);
    const res = await apiClient.get<any>(
      '/availability/service-slots',
      {
        params: {
          serviceId: resolvedId,
          date,
          ...(durationMinutes ? { durationMinutes } : {}),
        },
      }
    );
    const rawSlots: any[] = Array.isArray(res.data) ? res.data : (res.data?.slots || []);
    const slots: ServiceSlot[] = rawSlots.map((s) => {
      let start = s.startTime || '';
      let end = s.endTime || '';
      if (typeof s.timeFormatted === 'string' && s.timeFormatted.includes(' - ')) {
        const parts = s.timeFormatted.split(' - ');
        start = parts[0].trim();
        end = parts[1].trim();
      } else if (start.includes('T')) {
        const dStart = new Date(start);
        const dEnd = new Date(end);
        start = dStart.toTimeString().slice(0, 5);
        end = dEnd.toTimeString().slice(0, 5);
      }
      return {
        startTime: start,
        endTime: end,
        isAvailable: Boolean(s.isAvailable),
        price: Number(s.price ?? 0),
        reason: s.reason,
      };
    });
    return {
      serviceId: resolvedId,
      date,
      slots,
    };
  },

  // 2.3. Пошук вільних котеджів комплексу на діапазон дат
  searchAvailable: async (params: {
    locationId: string;
    checkInDate: string;
    checkOutDate: string;
    guests: number;
  }): Promise<Accommodation[]> => {
    const res = await apiClient.get<Accommodation[]>('/availability/search', {
      params: {
        locationId: resolveId(params.locationId),
        checkIn: params.checkInDate,
        checkOut: params.checkOutDate,
        guestCount: params.guests,
      },
    });
    return res.data;
  },
};
