'use client';

import React from 'react';
import { POSTER_SRC, getFireplaceTransition } from './hero/heroConfig';
import { useHeroScrub } from './hero/useHeroScrub';
import { HeroSlideIntro } from './hero/HeroSlideIntro';
import { HeroProgressBar } from './hero/HeroProgressBar';

export { HERO_SNAP_CONFIG } from './hero/heroConfig';

export function HeroScrollScrub() {
  const { containerRef, canvasRef, progress, isReady, startJourney } = useHeroScrub();

  const { vignetteOpacity, lightWashOpacity } = getFireplaceTransition(progress);

  return (
    <div
      ref={containerRef}
      className="relative w-full bg-[#F6F4EF] text-white"
      style={{ height: '320vh' }}
    >
      {/* Фіксований повноекранний в'юпорт */}
      <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center bg-[#0D0D10]">
        {/* Початковий постер до гідратації першого кадру */}
        <img
          src={POSTER_SRC}
          alt="Карпатський глемпінг на заході сонця"
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            isReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        />

        {/* Canvas для 60fps скрабінгу 202 кадрів (суцільний проліт у будинок, камін та білий фон) */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Кінематографічне затемнення на старті, яке світлішає під час прольоту */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0D0D10]/85 via-[#0D0D10]/20 to-[#0D0D10]/55 pointer-events-none"
          style={{ opacity: vignetteOpacity }}
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0D0D10]/55 via-transparent to-[#0D0D10]/55 pointer-events-none"
          style={{ opacity: vignetteOpacity }}
        />

        {/* Тонка акуратна лінія прогресу знизу */}
        <HeroProgressBar progress={progress} />

        {/* Єдиний стартовий екран (проліт запускається скролом або кнопкою «Дізнатися більше») */}
        <HeroSlideIntro progress={progress} onDiscoverMore={startJourney} />

        {/* Безшовне зведення фінальних білих кадрів полум'я в точний колір фону сторінки (#F6F4EF) */}
        {lightWashOpacity > 0.001 && (
          <div
            className="absolute inset-0 pointer-events-none z-30 bg-[#F6F4EF]"
            style={{ opacity: lightWashOpacity }}
          />
        )}
      </div>
    </div>
  );
}

export default HeroScrollScrub;
