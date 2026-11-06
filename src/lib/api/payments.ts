import { apiClient } from './apiClient';

export interface InitiatePaymentResponse {
  orderId: string;
  checkoutUrl: string;
  expiresAt: string;
}

export const paymentsApi = {
  // 5.1. Ініціалізація оплати замовлення
  initiate: async (
    orderId: string,
    provider: 'MONOBANK' | 'MOCK' | 'WAYFORPAY' | string = 'MOCK'
  ): Promise<InitiatePaymentResponse> => {
    const res = await apiClient.post<InitiatePaymentResponse>(
      `/payments/initiate/${orderId}`,
      { provider: provider.toLowerCase() }
    );
    return res.data;
  },

  // 5.2. Тестова успішна оплата
  simulateMockSuccess: async (orderId: string): Promise<any> => {
    const res = await apiClient.post(`/payments/mock/success/${orderId}`);
    return res.data;
  },

  // 5.3. Тестова неуспішна оплата
  simulateMockFail: async (orderId: string): Promise<any> => {
    const res = await apiClient.post(`/payments/mock/fail/${orderId}`);
    return res.data;
  },
};
