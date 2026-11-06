import React from 'react';
import type { Metadata } from 'next';
import { HeroScrollScrub } from '@/components/landing/HeroScrollScrub';
import { LandingPainSolution } from '@/components/landing/LandingPainSolution';
import { LandingFeaturesBento } from '@/components/landing/LandingFeaturesBento';
import { LandingShowcasePreview } from '@/components/landing/LandingShowcasePreview';
import { LandingPricing } from '@/components/landing/LandingPricing';
import { LandingFaq } from '@/components/landing/LandingFaq';
import { LandingCta } from '@/components/landing/LandingCta';

export const metadata: Metadata = {
  title: 'GlamPick — Система прямих бронювань для глемпінгів, котеджів і чанів',
  description:
    'Приймайте оплати за будиночки подобово та чани погодинно за власним посиланням в Instagram. Автоматичні перерви на розпал чанів, захист від накладок і 0% комісії.',
};

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F6F4EF] text-[#161618] selection:bg-[#C09A18] selection:text-[#161618]">
      <HeroScrollScrub />
      <LandingPainSolution />
      <LandingFeaturesBento />
      <LandingShowcasePreview />
      <LandingPricing />
      <LandingFaq />
      <LandingCta />
    </div>
  );
}
