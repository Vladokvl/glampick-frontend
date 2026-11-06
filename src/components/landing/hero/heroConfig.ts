import React from 'react';

export const TOTAL_FRAMES = 202;
export const FRAMES_DIR = '/hero-frames-seedance';
export const POSTER_SRC = '/hero-frames-seedance/frame_0001.webp';
export const DEMO_LOCATION_ID = 'a8d7b283-ff7a-4c5b-b453-2e9adb30d071';

// ╔══════════════════════════════════════════════════════════════════════╗
// ║  🎛️ CONFIGURABLE SNAP POINTS (Єдиний проліт: Старт -> Біла сторінка) ║
// ║                                                                      ║
// ║  Index 0 (0.00)      = Перший екран (Логотип, заголовок, кнопки)     ║
// ║  Index 1 (#solution) = Перший блок білої сторінки після каміна       ║
// ║                                                                      ║
// ║  Один скрол вниз або клік на «Дізнатися більше» проводить глядача    ║
// ║  крізь увесь будинок і вогонь каміна прямо на білу сторінку.         ║
// ╚══════════════════════════════════════════════════════════════════════╝
export const HERO_SNAP_POINTS = [0.0];
export const HERO_SNAP_DURATION = 4.0;
export const HERO_RETURN_DURATION = 1.65;
export const NEXT_SECTION_SELECTOR = '#solution';

export const HERO_SNAP_CONFIG = {
  enabled: true,
  duration: HERO_SNAP_DURATION,
  points: [
    { id: 'sky', label: '01. Старт', progress: 0.0, range: [0, 0.88] },
    { id: 'solution', label: '02. Сторінка', progress: 1.0, range: [0.89, 1.0] },
  ],
};

/**
 * Швидка відзивчива крива для доїзду з середини скролу, прискорення повторним скролом або повернення вгору
 */
export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

/**
 * Кінематографічна C1-гладка крива швидкості прольоту зі старту (0 -> 100%):
 * - 0% .. 40% відео (небо -> ліс -> підліт до будинку): бадьорий підліт за перші ~23% часу
 * - 40% .. 86% відео (вхід у будинок -> вітальня -> камін): плавне сповільнення вдвічі
 * - 86% .. 100% відео + вихід на білу сторінку (#solution): швидке засвітлення полум'ям і доїзд блоку
 */
export function buildHeroFlightEasing(videoEndRatio: number, isForward: boolean): (t: number) => number {
  if (!isForward) {
    return easeOutCubic;
  }

  const r = Math.max(0.5, Math.min(0.9, videoEndRatio));

  const knots = [
    { t: 0.0, y: 0.0, m: 0.65 * r },
    { t: 0.23, y: 0.4 * r, m: 0.92 * r },
    { t: 0.78, y: 0.86 * r, m: 0.88 * r },
    { t: 0.9, y: 1.0 * r, m: 1.5 * (1 - r) + 0.4 * r },
    { t: 1.0, y: 1.0, m: 0.0 },
  ];

  return (rawT: number) => {
    const t = Math.max(0, Math.min(1, rawT));
    if (t <= 0) return 0;
    if (t >= 1) return 1;

    let i = 0;
    while (i < knots.length - 2 && t > knots[i + 1].t) {
      i++;
    }

    const k0 = knots[i];
    const k1 = knots[i + 1];
    const h = k1.t - k0.t;
    const u = (t - k0.t) / h;
    const u2 = u * u;
    const u3 = u2 * u;

    const h00 = 2 * u3 - 3 * u2 + 1;
    const h10 = u3 - 2 * u2 + u;
    const h01 = -2 * u3 + 3 * u2;
    const h11 = u3 - u2;

    return h00 * k0.y + h10 * h * k0.m + h01 * k1.y + h11 * h * k1.m;
  };
}

/**
 * Скрол-паралакс для першого екрана:
 * На старті блок стоїть по центру, а при початку прольоту
 * плавно піднімається вгору і розчиняється, відкриваючи чистий відеоряд.
 */
export function getSlideStyle(
  progress: number,
  start: number,
  fadeInEnd: number,
  fadeOutStart: number,
  end: number,
  isFirstSlide = false
): React.CSSProperties {
  let opacity = 0;
  let translateY = 0;
  let scale = 1;

  if (isFirstSlide) {
    if (progress <= fadeOutStart) {
      const drift = fadeOutStart > 0 ? progress / fadeOutStart : 0;
      opacity = 1;
      translateY = -drift * 24;
      scale = 1;
    } else if (progress > fadeOutStart && progress <= end) {
      const t = (progress - fadeOutStart) / (end - fadeOutStart);
      const eased = t * t * (3 - 2 * t);
      opacity = 1 - eased;
      translateY = -24 - t * 120;
      scale = 1 - t * 0.03;
    } else {
      opacity = 0;
      translateY = -144;
      scale = 0.97;
    }
  }

  return {
    opacity,
    transform: `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`,
    pointerEvents: opacity > 0.45 ? 'auto' : 'none',
    visibility: opacity > 0.01 ? 'visible' : 'hidden',
    willChange: 'transform, opacity',
  };
}

/**
 * Під час фінального вльоту камери у вогонь (кадри 180..202, progress 0.86 -> 1.00)
 * прибираємо віньєтки, щоб полум'я вибілило екран у колір сторінки (#F6F4EF).
 */
export function getFireplaceTransition(progress: number) {
  const vignetteFade = Math.max(0, Math.min(1, (progress - 0.18) / 0.15));
  // Після зникнення першого екрана робимо відео максимально чистим і світлим
  const vignetteOpacity = 1 - vignetteFade * 0.75;

  const endVignetteFade = Math.max(0, Math.min(1, (progress - 0.84) / 0.1));
  const finalVignetteOpacity = vignetteOpacity * (1 - endVignetteFade);

  const rawWash = Math.max(0, Math.min(1, (progress - 0.94) / 0.06));
  const lightWashOpacity = rawWash * rawWash * (3 - 2 * rawWash);

  return {
    vignetteOpacity: finalVignetteOpacity,
    lightWashOpacity,
  };
}
