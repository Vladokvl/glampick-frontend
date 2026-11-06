import React from 'react';
import { Bath, Flame, Utensils, Compass, HelpCircle, Layers } from 'lucide-react';

export type CategoryFilter =
  | 'ALL'
  | 'BATH_VATS'
  | 'SAUNA'
  | 'RESTAURANT'
  | 'ENTERTAINMENT'
  | 'OTHER';

export interface CategoryTabConfig {
  key: CategoryFilter;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const CATEGORY_TABS: CategoryTabConfig[] = [
  { key: 'ALL', label: 'Всі', icon: Layers },
  { key: 'BATH_VATS', label: 'Чани та купелі', icon: Bath },
  { key: 'SAUNA', label: 'Сауна та лазня', icon: Flame },
  { key: 'RESTAURANT', label: 'Альтанки та BBQ', icon: Utensils },
  { key: 'ENTERTAINMENT', label: 'SPA та відпочинок', icon: Compass },
  { key: 'OTHER', label: 'Інше', icon: HelpCircle },
];

export function matchesCategory(category: string | undefined, filter: CategoryFilter): boolean {
  if (filter === 'ALL') return true;
  const cat = (category || '').toUpperCase();

  switch (filter) {
    case 'BATH_VATS':
      return cat === 'HOT_TUB' || cat === 'JACUZZI' || cat === 'BATH_VATS';
    case 'SAUNA':
      return cat === 'SAUNA';
    case 'RESTAURANT':
      return cat === 'RESTAURANT' || cat === 'BBQ';
    case 'ENTERTAINMENT':
      return (
        cat === 'ENTERTAINMENT' ||
        cat === 'HOOKAH' ||
        cat === 'MASSAGE' ||
        cat === 'TERRACE'
      );
    case 'OTHER':
      return (
        cat === 'OTHER' ||
        ![
          'HOT_TUB',
          'JACUZZI',
          'BATH_VATS',
          'SAUNA',
          'RESTAURANT',
          'BBQ',
          'ENTERTAINMENT',
          'HOOKAH',
          'MASSAGE',
          'TERRACE',
        ].includes(cat)
      );
    default:
      return true;
  }
}

export function getCategoryBadge(category: string | undefined): {
  label: string;
  className: string;
  dotClassName?: string;
} {
  const cat = (category || '').toUpperCase();
  if (cat === 'HOT_TUB' || cat === 'JACUZZI' || cat === 'BATH_VATS') {
    return {
      label: 'Чан / Купіль',
      className:
        'bg-white/95 text-[#1A1A1E] border-white/80 shadow-xs backdrop-blur-md',
      dotClassName: 'bg-[#C09A18]',
    };
  }
  if (cat === 'SAUNA') {
    return {
      label: 'Сауна та лазня',
      className:
        'bg-white/95 text-[#1A1A1E] border-white/80 shadow-xs backdrop-blur-md',
      dotClassName: 'bg-orange-500',
    };
  }
  if (cat === 'BBQ') {
    return {
      label: 'Альтанка / BBQ',
      className:
        'bg-white/95 text-[#1A1A1E] border-white/80 shadow-xs backdrop-blur-md',
      dotClassName: 'bg-amber-600',
    };
  }
  if (cat === 'RESTAURANT') {
    return {
      label: 'Харчування',
      className:
        'bg-white/95 text-[#1A1A1E] border-white/80 shadow-xs backdrop-blur-md',
      dotClassName: 'bg-amber-600',
    };
  }
  if (cat === 'MASSAGE') {
    return {
      label: 'Масаж / SPA',
      className:
        'bg-white/95 text-[#1A1A1E] border-white/80 shadow-xs backdrop-blur-md',
      dotClassName: 'bg-purple-600',
    };
  }
  if (cat === 'TERRACE') {
    return {
      label: 'Панорамна тераса',
      className:
        'bg-white/95 text-[#1A1A1E] border-white/80 shadow-xs backdrop-blur-md',
      dotClassName: 'bg-emerald-600',
    };
  }
  if (cat === 'HOOKAH') {
    return {
      label: 'Кальян',
      className:
        'bg-white/95 text-[#1A1A1E] border-white/80 shadow-xs backdrop-blur-md',
      dotClassName: 'bg-indigo-600',
    };
  }
  if (cat === 'ENTERTAINMENT') {
    return {
      label: 'Розваги',
      className:
        'bg-white/95 text-[#1A1A1E] border-white/80 shadow-xs backdrop-blur-md',
      dotClassName: 'bg-purple-600',
    };
  }
  return {
    label: 'Інше',
    className:
      'bg-white/95 text-[#1A1A1E] border-white/80 shadow-xs backdrop-blur-md',
    dotClassName: 'bg-stone-500',
  };
}
