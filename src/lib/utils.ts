import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number, currency: string = 'UAH'): string {
  const formatted = new Intl.NumberFormat('uk-UA').format(amount);
  return `${formatted} ₴`;
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours > 0 && remainingMinutes > 0) {
    return `${hours} год ${remainingMinutes} хв`;
  }
  if (hours > 0) {
    return `${hours} год`;
  }
  return `${minutes} хв`;
}
