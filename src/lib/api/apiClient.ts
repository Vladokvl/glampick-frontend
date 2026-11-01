import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Додавання токена авторизації до кожного запиту
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('glampick_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Автоматичне оновлення токена при отриманні 401 через Refresh Token
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login') &&
      !originalRequest.url?.includes('/auth/refresh')
    ) {
      originalRequest._retry = true;

      if (typeof window !== 'undefined') {
        const refreshToken = localStorage.getItem('glampick_refresh_token');

        if (refreshToken) {
          try {
            const res = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
            const { accessToken: newAccess, refreshToken: newRefreshToken } = res.data;

            localStorage.setItem('glampick_access_token', newAccess);
            if (newRefreshToken) {
              localStorage.setItem('glampick_refresh_token', newRefreshToken);
            }

            originalRequest.headers.Authorization = `Bearer ${newAccess}`;
            return apiClient(originalRequest);
          } catch (refreshErr) {
            // Refresh токен прострочений або відкликаний — очищаємо сесію
            localStorage.removeItem('glampick_access_token');
            localStorage.removeItem('glampick_refresh_token');
            localStorage.removeItem('glampick_user');

            if (
              window.location.pathname.startsWith('/dashboard') ||
              window.location.pathname.startsWith('/admin')
            ) {
              window.location.href = '/login';
            }
          }
        } else {
          // Немає refresh токена
          localStorage.removeItem('glampick_access_token');
          localStorage.removeItem('glampick_user');
          if (
            window.location.pathname.startsWith('/dashboard') ||
            window.location.pathname.startsWith('/admin')
          ) {
            window.location.href = '/login';
          }
        }
      }
    }

    return Promise.reject(error);
  }
);
