'use client';

import React from 'react';

interface HeroProgressBarProps {
  progress: number;
}

export function HeroProgressBar({ progress }: HeroProgressBarProps) {
  return (
    <div
      className={`fixed bottom-0 left-0 right-0 z-40 pointer-events-none transition-opacity duration-300 ${
        progress < 0.98 ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div className="relative w-full h-[2.5px] bg-black/60 overflow-hidden">
        <div
          className="absolute top-0 left-0 h-full w-full bg-[#C09A18] shadow-[0_0_8px_rgba(192,154,24,0.6)] origin-left will-change-transform"
          style={{ transform: `scaleX(${progress})` }}
        />
      </div>
    </div>
  );
}
