import { create } from 'zustand';

interface HostLocationState {
  activeLocationId: string | null;
  setActiveLocationId: (id: string | null) => void;
}

export const useHostLocationStore = create<HostLocationState>((set) => ({
  activeLocationId: null,

  setActiveLocationId: (id: string | null) => {
    if (typeof window !== 'undefined') {
      if (id) {
        localStorage.setItem('glampick_active_location_id', id);
      } else {
        localStorage.removeItem('glampick_active_location_id');
      }
    }
    set({ activeLocationId: id });
  },
}));
