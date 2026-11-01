import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  Location,
  Accommodation,
  AddonService,
  BookingType,
  PaymentType,
  PricingCalculationResponse,
} from '@/lib/types';

export interface SelectedAddon {
  addon: AddonService;
  selectedOptionIds: string[];
  selectedDates?: string[]; // Список дат (YYYY-MM-DD), на які замовлено послугу
  readyTime?: string;       // Бажаний час готовності (наприклад "18:00")
  slotStartTime?: string;
  slotEndTime?: string;
}

interface BookingState {
  location: Location | null;
  accommodation: Accommodation | null;
  checkInDate: string | null; // YYYY-MM-DD
  checkOutDate: string | null; // YYYY-MM-DD
  guestsCount: number;
  selectedAddons: SelectedAddon[];
  pricing: PricingCalculationResponse | null;

  // Guest details
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  notes: string;

  // Checkout preferences
  bookingType: BookingType;
  paymentType: PaymentType;

  // Actions
  setLocation: (loc: Location) => void;
  setAccommodation: (acc: Accommodation) => void;
  setDates: (checkIn: string, checkOut: string) => void;
  setGuestsCount: (count: number) => void;
  toggleAddon: (addon: AddonService, optionIds?: string[]) => void;
  setPricing: (pricing: PricingCalculationResponse | null) => void;
  setGuestInfo: (info: { guestName: string; guestEmail: string; guestPhone: string; notes?: string }) => void;
  setPaymentOptions: (options: { bookingType: BookingType; paymentType: PaymentType }) => void;
  resetBooking: () => void;
}

const initialState = {
  location: null,
  accommodation: null,
  checkInDate: null,
  checkOutDate: null,
  guestsCount: 2,
  selectedAddons: [],
  pricing: null,
  guestName: '',
  guestEmail: '',
  guestPhone: '',
  notes: '',
  bookingType: 'ONLINE_PAYMENT' as BookingType,
  paymentType: 'FULL' as PaymentType,
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      ...initialState,

      setLocation: (location) => set({ location }),
      setAccommodation: (accommodation) => set({ accommodation }),
      setDates: (checkInDate, checkOutDate) => set({ checkInDate, checkOutDate }),
      setGuestsCount: (guestsCount) => set({ guestsCount }),

      toggleAddon: (addon, optionIds = []) =>
        set((state) => {
          const exists = state.selectedAddons.some((a) => a.addon.serviceId === addon.serviceId);
          if (exists) {
            return {
              selectedAddons: state.selectedAddons.filter((a) => a.addon.serviceId !== addon.serviceId),
            };
          }
          return {
            selectedAddons: [...state.selectedAddons, { addon, selectedOptionIds: optionIds }],
          };
        }),

      setPricing: (pricing) => set({ pricing }),

      setGuestInfo: (info) =>
        set({
          guestName: info.guestName,
          guestEmail: info.guestEmail,
          guestPhone: info.guestPhone,
          notes: info.notes || '',
        }),

      setPaymentOptions: (options) =>
        set({
          bookingType: options.bookingType,
          paymentType: options.paymentType,
        }),

      resetBooking: () => set(initialState),
    }),
    {
      name: 'glampick_booking_draft',
    }
  )
);
