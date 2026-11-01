import { apiClient } from './apiClient';
import {
  SubscriptionPlan,
  MySubscriptionResponse,
  CheckoutSubscriptionDto,
  SubscriptionInvoice,
} from '../types';

export interface CheckoutSubscriptionResponse {
  invoiceId: string;
  tier: string;
  periodMonths: number;
  amount: number;
  currency: string;
  checkoutUrl: string;
}

export const subscriptionsApi = {
  // 8.1. Публічний список тарифних планів
  getPlans: async (): Promise<SubscriptionPlan[]> => {
    const res = await apiClient.get<SubscriptionPlan[]>('/subscriptions/plans');
    return res.data;
  },

  // 8.2. Статус поточної підписки хоста
  getMySubscription: async (): Promise<MySubscriptionResponse> => {
    const res = await apiClient.get<MySubscriptionResponse>('/subscriptions/my');
    return res.data;
  },

  // 8.3. Створення рахунку на підписку
  checkout: async (
    dto: CheckoutSubscriptionDto
  ): Promise<CheckoutSubscriptionResponse> => {
    const res = await apiClient.post<CheckoutSubscriptionResponse>(
      '/subscriptions/checkout',
      dto
    );
    return res.data;
  },

  // 8.4. Симуляція оплати підписки в один клік (тестування)
  simulateMockSuccess: async (invoiceId: string): Promise<any> => {
    const res = await apiClient.post(
      `/subscriptions/mock/success/${invoiceId}`
    );
    return res.data;
  },

  // 8.5. Історія рахунків та квитанцій хоста
  getInvoices: async (): Promise<SubscriptionInvoice[]> => {
    const res = await apiClient.get<SubscriptionInvoice[]>('/subscriptions/invoices');
    return res.data;
  },
};
