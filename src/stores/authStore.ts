import { create } from 'zustand';
import { User, AuthResponse } from '@/lib/types';
import { authApi } from '@/lib/api/auth';
import { queryClient } from '@/lib/queryClient';

export function setAuthCookies(accessToken: string, role: string) {
  if (typeof document === 'undefined') return;
  const maxAge = 30 * 24 * 60 * 60; // 30 days
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const secure = isHttps ? '; Secure' : '';
  document.cookie = `glampick_access_token=${encodeURIComponent(accessToken)}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
  document.cookie = `glampick_role=${encodeURIComponent(role)}; path=/; max-age=${maxAge}; SameSite=Lax${secure}`;
}

export function clearAuthCookies() {
  if (typeof document === 'undefined') return;
  document.cookie = 'glampick_access_token=; path=/; max-age=0; SameSite=Lax';
  document.cookie = 'glampick_role=; path=/; max-age=0; SameSite=Lax';
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (data: AuthResponse) => void;
  setUser: (user: User) => void;
  clearAuth: () => void;
  fetchMe: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  setAuth: (data: AuthResponse) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('glampick_access_token', data.accessToken);
      localStorage.setItem('glampick_refresh_token', data.refreshToken);
      localStorage.setItem('glampick_user', JSON.stringify(data.user));
      setAuthCookies(data.accessToken, data.user.role);
    }
    set({
      user: data.user,
      isAuthenticated: true,
      isLoading: false,
    });
  },

  setUser: (user: User) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('glampick_user', JSON.stringify(user));
      const token = localStorage.getItem('glampick_access_token');
      if (token) {
        setAuthCookies(token, user.role);
      }
    }
    set({ user });
  },

  clearAuth: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('glampick_access_token');
      localStorage.removeItem('glampick_refresh_token');
      localStorage.removeItem('glampick_user');
      localStorage.removeItem('glampick_active_location_id');
      clearAuthCookies();
    }
    queryClient.clear();
    set({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
  },

  fetchMe: async () => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('glampick_access_token');
      const savedUserStr = localStorage.getItem('glampick_user');
      let savedUser: User | null = null;
      if (savedUserStr) {
        try {
          savedUser = JSON.parse(savedUserStr);
        } catch {
          // ignore parse error
        }
      }

      if (!token) {
        clearAuthCookies();
        set({ user: null, isAuthenticated: false, isLoading: false });
        return;
      }

      // Immediately hydrate saved user to prevent visual flicker
      if (savedUser) {
        setAuthCookies(token, savedUser.role);
        set({ user: savedUser, isAuthenticated: true, isLoading: false });
      }
    }

    try {
      const user = await authApi.getMe();
      if (typeof window !== 'undefined') {
        localStorage.setItem('glampick_user', JSON.stringify(user));
        const token = localStorage.getItem('glampick_access_token');
        if (token) {
          setAuthCookies(token, user.role);
        }
      }
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('glampick_access_token');
        localStorage.removeItem('glampick_refresh_token');
        localStorage.removeItem('glampick_user');
        localStorage.removeItem('glampick_active_location_id');
        clearAuthCookies();
      }
      queryClient.clear();
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('glampick_access_token');
      localStorage.removeItem('glampick_refresh_token');
      localStorage.removeItem('glampick_user');
      localStorage.removeItem('glampick_active_location_id');
      clearAuthCookies();
    }
    queryClient.clear();
    set({ user: null, isAuthenticated: false, isLoading: false });
  },
}));
