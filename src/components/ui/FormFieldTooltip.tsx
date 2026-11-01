'use client';

import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface FormFieldTooltipProps {
  content: string;
}

export function FormFieldTooltip({ content }: FormFieldTooltipProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative inline-flex items-center ml-1.5 align-middle">
      <button
        type="button"
        onMouseEnter={() => setIsVisible(true)}
        onMouseLeave={() => setIsVisible(false)}
        onFocus={() => setIsVisible(true)}
        onBlur={() => setIsVisible(false)}
        className="text-stone-400 hover:text-stone-600 transition-colors p-0.5 rounded-full hover:bg-stone-100 focus:outline-none cursor-help"
        aria-label="Довідка по полю"
      >
        <HelpCircle className="w-3.5 h-3.5" />
      </button>

      {isVisible && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-2.5 bg-stone-900 text-stone-100 text-xs rounded-xl shadow-xl z-50 pointer-events-none transition-all duration-150 animate-in fade-in zoom-in-95">
          <p className="leading-relaxed font-normal">{content}</p>
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-stone-900" />
        </div>
      )}
    </div>
  );
}
