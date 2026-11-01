import { apiClient } from './apiClient';
import { Location, Accommodation, Service, AddonService } from '../types';
import { SHALASH_IDS } from '../mocks/demoData';

const DEMO_ID_MAP: Record<string, string> = {
  'demo-carpathian-relax': SHALASH_IDS.location,
  'demo-forest-echo': SHALASH_IDS.location,
  'demo-mountain-whisper': SHALASH_IDS.location,
  '2b4e9440-7378-409b-b451-6b8c7529545a': SHALASH_IDS.location,
  'demo-dome-1': SHALASH_IDS.house1,
  '0aaadfc6-1d16-4eb2-987b-a6da76e7efcb': SHALASH_IDS.house1,
  'demo-dome-2': SHALASH_IDS.house2,
  '9b8de6c4-d6b5-440b-bd9b-5321969222f5': SHALASH_IDS.house2,
  '71cc71f9-bc40-46df-97cf-b130601449d6': SHALASH_IDS.house1,
  'demo-chan-1': SHALASH_IDS.chan1,
  'b59757d4-ff73-4ee6-a065-d4ee17b5bf4f': SHALASH_IDS.chan1,
};

const resolveId = (id: string) => DEMO_ID_MAP[id] || id;

export const catalogApi = {
  // 1.1. Список активних комплексів
  getLocations: async (): Promise<Location[]> => {
    const res = await apiClient.get<Location[]>('/catalog/locations');
    return res.data;
  },

  // 1.2. Детальна сторінка комплексу
  getLocation: async (id: string): Promise<Location> => {
    const res = await apiClient.get<Location>(`/catalog/locations/${resolveId(id)}`);
    return res.data;
  },

  // 1.3. Список будиночків / куполів комплексу
  getAccommodations: async (locationId: string): Promise<Accommodation[]> => {
    const res = await apiClient.get<Accommodation[]>(`/catalog/locations/${resolveId(locationId)}/accommodations`);
    return res.data;
  },

  // 1.4. Послуги для замовлення «з вулиці» (Standalone)
  getServices: async (locationId: string): Promise<Service[]> => {
    const res = await apiClient.get<Service[]>(`/catalog/locations/${resolveId(locationId)}/services`);
    return res.data;
  },

  // 1.5. Аддони для обраного будиночка (Пакетні послуги для мешканців)
  getAddons: async (accommodationId: string): Promise<AddonService[]> => {
    const res = await apiClient.get<AddonService[]>(`/catalog/accommodations/${resolveId(accommodationId)}/addons`);
    return res.data;
  },

  // 1.6. Отримання будиночка за його ID
  getAccommodation: async (accommodationId: string): Promise<Accommodation> => {
    const res = await apiClient.get<Accommodation>(`/catalog/accommodations/${resolveId(accommodationId)}`);
    return res.data;
  },

  // 1.7. Отримання послуги за її ID
  getService: async (serviceId: string): Promise<Service> => {
    const res = await apiClient.get<Service>(`/catalog/services/${resolveId(serviceId)}`);
    return res.data;
  },
};
