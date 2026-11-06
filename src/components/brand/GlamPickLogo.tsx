'use client';

import React from 'react';
import Link from 'next/link';

export interface GlamPickLogoProps {
  variant?: 'full' | 'icon';
  tone?: 'basalt' | 'ochre' | 'white' | 'current';
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  subtitle?: string;
  href?: string;
  className?: string;
}

export function GlamPickLogo({
  variant = 'full',
  tone = 'current',
  size = 'md',
  subtitle,
  href,
  className = '',
}: GlamPickLogoProps) {
  const toneClasses = {
    basalt: 'text-[#1A1A1E]',
    ochre: 'text-[#C09A18]',
    white: 'text-white',
    current: 'text-current',
  }[tone];

  const sizeConfigs = {
    sm: { iconSize: 'h-6 w-6', textClass: 'text-base', subClass: 'text-[9px]', gapClass: 'gap-2' },
    md: { iconSize: 'h-8 w-8', textClass: 'text-xl', subClass: 'text-[11px]', gapClass: 'gap-2.5' },
    lg: { iconSize: 'h-10 w-10', textClass: 'text-2xl', subClass: 'text-xs', gapClass: 'gap-2.5' },
    xl: { iconSize: 'h-14 w-14', textClass: 'text-4xl', subClass: 'text-sm', gapClass: 'gap-3.5' },
    '2xl': { iconSize: 'h-20 w-20', textClass: 'text-5xl', subClass: 'text-base', gapClass: 'gap-4' },
  }[size];

  const markSvg = (
    <svg
      viewBox="0 0 100 100"
      className={`${sizeConfigs.iconSize} shrink-0 fill-current`}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="
          M 50,12
          L 94,48
          L 74,48
          L 74,60
          L 50,86
          L 26,60
          L 26,48
          L 6,48
          Z
          M 50,26
          L 68,42
          L 48,42
          L 48,50
          L 62,50
          L 62,58
          L 50,70
          L 38,58
          L 38,38
          Z
        "
      />
    </svg>
  );

  const content = (
    <div className={`inline-flex items-center ${sizeConfigs.gapClass} ${toneClasses} ${className}`}>
      {markSvg}
      {variant === 'full' && (
        <div className="flex flex-col">
          <div className="flex items-baseline gap-1.5 leading-none">
            <span className={`font-extrabold tracking-tight ${sizeConfigs.textClass}`}>
              Glam<span className={tone === 'ochre' ? 'text-white' : 'text-[#C09A18]'}>Pick</span>
            </span>
          </div>
          {subtitle && (
            <span className={`mt-1 font-medium tracking-wider uppercase opacity-75 ${sizeConfigs.subClass}`}>
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex items-center transition-opacity hover:opacity-90">
        {content}
      </Link>
    );
  }

  return content;
}
