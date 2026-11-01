import { create } from 'zustand';
import { User, AuthResponse } from '@/lib/types';
import { authApi } from '@/lib/api/auth';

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
    }
    set({ user });
  },

  clearAuth: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('glampick_access_token');
      localStorage.removeItem('glampick_refresh_token');
      localStorage.removeItem('glampick_user');
      localStorage.removeItem('glampick_active_location_id');
    }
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
        set({ user: null, isAuthenticated: false, isLoading: false });
        return;
      }

      // Immediately hydrate saved user to prevent visual flicker
      if (savedUser) {
        set({ user: savedUser, isAuthenticated: true, isLoading: false });
      }
    }

    try {
      const user = await authApi.getMe();
      if (typeof window !== 'undefined') {
        localStorage.setItem('glampick_user', JSON.stringify(user));
      }
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('glampick_access_token');
        localStorage.removeItem('glampick_refresh_token');
        localStorage.removeItem('glampick_user');
        localStorage.removeItem('glampick_active_location_id');
      }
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
    }
    set({ user: null, isAuthenticated: false, isLoading: false });
  },
}));
