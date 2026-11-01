import { apiClient } from './apiClient';
import { User, Location, SubscriptionInvoice } from '../types';

export const superAdminApi = {
  // Користувачі (тільки для SUPER_ADMIN)
  getUsers: async (): Promise<User[]> => {
    const res = await apiClient.get<User[]>('/users');
    return Array.isArray(res.data) ? res.data : [];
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
    const res = await apiClient.get<Location[]>('/locations');
    return Array.isArray(res.data) ? res.data : [];
  },

  // Всі інвойси підписок
  getAllInvoices: async (): Promise<SubscriptionInvoice[]> => {
    const res = await apiClient.get<SubscriptionInvoice[]>('/subscriptions/invoices');
    return Array.isArray(res.data) ? res.data : [];
  },
};
