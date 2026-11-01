import { apiClient } from './apiClient';
import { User, Location, SubscriptionInvoice } from '../types';
import { DEMO_USERS, DEMO_LOCATIONS, DEMO_INVOICES } from '../mocks/demoData';

export const superAdminApi = {
  // Користувачі (тільки для SUPER_ADMIN)
  getUsers: async (): Promise<User[]> => {
    try {
      const res = await apiClient.get<User[]>('/users');
      return res.data?.length ? res.data : DEMO_USERS;
    } catch {
      return DEMO_USERS;
    }
  },

  updateUser: async (
    id: string,
    data: { role?: string; subscriptionTier?: string; subscriptionExpiresAt?: string | null }
  ): Promise<User> => {
    const res = await apiClient.patch<User>(`/users/${id}`, data);
    return res.data;
  },

  deleteUser: async (id: string): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },

  // Всі локації платформи
  getAllLocations: async (): Promise<Location[]> => {
    try {
      const res = await apiClient.get<Location[]>('/locations');
      return res.data?.length ? res.data : DEMO_LOCATIONS;
    } catch {
      return DEMO_LOCATIONS;
    }
  },

  // Всі інвойси підписок
  getAllInvoices: async (): Promise<SubscriptionInvoice[]> => {
    try {
      const res = await apiClient.get<SubscriptionInvoice[]>('/subscriptions/invoices');
      return res.data?.length ? res.data : DEMO_INVOICES;
    } catch {
      return DEMO_INVOICES;
    }
  },
};
