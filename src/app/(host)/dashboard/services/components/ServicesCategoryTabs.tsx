'use client';

import React from 'react';
import {
  CATEGORY_TABS,
  CategoryFilter,
} from './services.helpers';

interface ServicesCategoryTabsProps {
  activeCategory: CategoryFilter;
  categoryCounts: Record<CategoryFilter, number>;
  onSelectCategory: (category: CategoryFilter) => void;
}

export const ServicesCategoryTabs: React.FC<ServicesCategoryTabsProps> = ({
  activeCategory,
  categoryCounts,
  onSelectCategory,
}) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
      {CATEGORY_TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeCategory === tab.key;
        const count = categoryCounts[tab.key];

        return (
          <button
            key={tab.key}
            type="button"
            onClick={() => onSelectCategory(tab.key)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border cursor-pointer ${
              isActive
                ? 'bg-[#1A1A1E] text-white border-[#1A1A1E] shadow-2xs'
                : 'bg-white text-stone-600 border-[#1A1A1E]/10 hover:bg-[#F5F5F7]'
            }`}
          >
            <Icon className={`w-4 h-4 ${isActive ? 'text-[#C09A18]' : 'text-stone-400'}`} />
            <span>{tab.label}</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-md font-bold tabular-nums ${
                isActive
                  ? 'bg-[#C09A18] text-[#1A1A1E]'
                  : 'bg-[#ECECEE] text-[#1A1A1E]'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
};
