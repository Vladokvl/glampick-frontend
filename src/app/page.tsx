import React from 'react';
import type { Metadata } from 'next';
import { LandingHero } from '@/components/landing/LandingHero';
import { LandingPainSolution } from '@/components/landing/LandingPainSolution';
import { LandingFeaturesBento } from '@/components/landing/LandingFeaturesBento';
import { LandingShowcasePreview } from '@/components/landing/LandingShowcasePreview';
import { LandingPricing } from '@/components/landing/LandingPricing';
import { LandingFaq } from '@/components/landing/LandingFaq';
import { LandingCta } from '@/components/landing/LandingCta';

export const metadata: Metadata = {
  title: 'GlamPick — Спеціалізована SaaS-система бронювання для глемпінгів і чанів',
  description:
    'Платформа онлайн-бронювання для власників заміського відпочинку: захист від овербукінгу спільних чанів, авто-буфери на прибирання, персональна мобільна вітрина та 0% комісії.',
};

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#ECECEE] selection:bg-[#C09A18] selection:text-[#1A1A1E]">
      <LandingHero />
      <LandingPainSolution />
      <LandingFeaturesBento />
      <LandingShowcasePreview />
      <LandingPricing />
      <LandingFaq />
      <LandingCta />
    </div>
  );
}
