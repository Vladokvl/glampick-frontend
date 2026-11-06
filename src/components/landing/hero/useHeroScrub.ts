'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import {
  TOTAL_FRAMES,
  FRAMES_DIR,
  HERO_SNAP_CONFIG,
  HERO_SNAP_POINTS,
  HERO_SNAP_DURATION,
  HERO_RETURN_DURATION,
  NEXT_SECTION_SELECTOR,
  buildHeroFlightEasing,
  easeOutCubic,
} from './heroConfig';

export function useHeroScrub() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const [isReady, setIsReady] = useState(false);

  const { lenis } = useSmoothScroll();
  const lenisRef = useRef(lenis);
  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  const imagesRef = useRef<(HTMLImageElement | null)[]>([]);
  const targetFrameRef = useRef(0);
  const currentFrameRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const targetIndexRef = useRef(0);
  const isGlidingRef = useRef(false);

  const getFrameSrc = useCallback((index: number) => {
    const num = String(index + 1).padStart(4, '0');
    return `${FRAMES_DIR}/frame_${num}.webp`;
  }, []);

  // Draw frame to canvas with cover-fit, retina DPR scaling, and sub-frame blending inside cabin
  const drawFrame = useCallback((exactFrame: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const images = imagesRef.current;
    const baseIndex = Math.max(0, Math.min(TOTAL_FRAMES - 1, Math.floor(exactFrame)));
    const nextIndex = Math.min(TOTAL_FRAMES - 1, baseIndex + 1);
    const frac = exactFrame - baseIndex;

    let img = images[baseIndex];
    if (!img || !img.complete || img.naturalWidth === 0) {
      for (let offset = 1; offset < images.length; offset++) {
        const prev = images[baseIndex - offset];
        if (prev && prev.complete && prev.naturalWidth > 0) {
          img = prev;
          break;
        }
        const next = images[baseIndex + offset];
        if (next && next.complete && next.naturalWidth > 0) {
          img = next;
          break;
        }
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const clientW = canvas.clientWidth;
    const clientH = canvas.clientHeight;

    if (canvas.width !== clientW * dpr || canvas.height !== clientH * dpr) {
      canvas.width = clientW * dpr;
      canvas.height = clientH * dpr;
    }

    ctx.save();
    ctx.scale(dpr, dpr);

    const imgW = img.naturalWidth;
    const imgH = img.naturalHeight;
    const imgRatio = imgW / imgH;
    const canvasRatio = clientW / clientH;

    let drawW = clientW;
    let drawH = clientH;
    let offsetX = 0;
    let offsetY = 0;

    if (canvasRatio > imgRatio) {
      drawW = clientW;
      drawH = clientW / imgRatio;
      offsetY = (clientH - drawH) / 2;
    } else {
      drawH = clientH;
      drawW = clientH * imgRatio;
      offsetX = (clientW - drawW) / 2;
    }

    ctx.clearRect(0, 0, clientW, clientH);
    ctx.globalAlpha = 1;
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

    // Sub-frame crossfade after 38% of video (slow glide inside the cabin) for ultra-smooth motion
    const normalizedPos = exactFrame / (TOTAL_FRAMES - 1);
    if (normalizedPos >= 0.38 && normalizedPos <= 0.88 && frac > 0.02 && nextIndex !== baseIndex) {
      const nextImg = images[nextIndex];
      if (nextImg && nextImg.complete && nextImg.naturalWidth > 0) {
        ctx.globalAlpha = frac;
        ctx.drawImage(nextImg, offsetX, offsetY, drawW, drawH);
      }
    }

    ctx.restore();
  }, []);

  // Preload frames progressively
  useEffect(() => {
    setIsReady(false);
    const images: (HTMLImageElement | null)[] = new Array(TOTAL_FRAMES).fill(null);
    imagesRef.current = images;

    let mounted = true;
    const firstImg = new Image();
    firstImg.src = getFrameSrc(0);
    images[0] = firstImg;

    firstImg.onload = () => {
      if (!mounted) return;
      setIsReady(true);
      drawFrame(0);

      const priorityBatch = Math.min(45, TOTAL_FRAMES);
      for (let i = 1; i < priorityBatch; i++) {
        const img = new Image();
        img.src = getFrameSrc(i);
        images[i] = img;
      }

      const loadRemainder = () => {
        if (!mounted) return;
        for (let i = priorityBatch; i < TOTAL_FRAMES; i++) {
          const img = new Image();
          img.src = getFrameSrc(i);
          images[i] = img;
        }
      };

      if ('requestIdleCallback' in window) {
        (window as unknown as { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(
          loadRemainder
        );
      } else {
        setTimeout(loadRemainder, 100);
      }
    };

    return () => {
      mounted = false;
    };
  }, [getFrameSrc, drawFrame]);

  // Function to glide to either Index 0 (Start) or Index 1 (#solution on white page)
  const goToSection = useCallback((index: number, boost = false) => {
    const container = containerRef.current;
    if (!container) return;

    const PAGE_SECTION_INDEX = HERO_SNAP_POINTS.length;
    const TOTAL_SECTIONS = HERO_SNAP_POINTS.length + 1;
    const clamped = Math.max(0, Math.min(TOTAL_SECTIONS - 1, index));

    const maxScroll = Math.max(1, container.offsetHeight - window.innerHeight);
    const nextSectionEl = document.querySelector(NEXT_SECTION_SELECTOR);
    const sectionTopY = nextSectionEl
      ? nextSectionEl.getBoundingClientRect().top + window.scrollY
      : container.offsetHeight;

    const isForward = clamped === PAGE_SECTION_INDEX;
    const targetY = isForward ? sectionTopY : (HERO_SNAP_POINTS[clamped] ?? 0) * maxScroll;

    const currentY = window.scrollY;
    const totalSpan = Math.max(1, sectionTopY);
    const remainingDistance = Math.abs(targetY - currentY);
    const remainingRatio = Math.max(0.05, Math.min(1, remainingDistance / totalSpan));

    // Якщо вже майже на місці (< 15px) — миттєво фіксуємо без анімації
    if (remainingDistance < 15) {
      targetIndexRef.current = clamped;
      isGlidingRef.current = false;
      return;
    }

    targetIndexRef.current = clamped;
    isGlidingRef.current = true;

    const videoEndRatio = sectionTopY > 0 ? maxScroll / sectionTopY : 0.6875;

    // Визначаємо, чи це чистий старт з самого верху (0..12%), чи розворот/доїзд з середини/прискорення
    const isFreshForwardStart = isForward && !boost && currentY < totalSpan * 0.12;

    let flightDuration: number;
    let flightEasing: (t: number) => number;

    if (boost) {
      if (isForward) {
        // Комфортне прискорення після 30%: плавно і відзивно, але без різких стрибків та пропуску кадрів
        flightDuration = Math.max(0.85, remainingRatio * 2.0);
      } else {
        flightDuration = Math.max(0.45, remainingRatio * 1.05);
      }
      flightEasing = easeOutCubic;
    } else if (isFreshForwardStart) {
      // Повний кінематографічний проліт зі старту (швидко до 40%, плавно в будинку)
      flightDuration = HERO_SNAP_DURATION;
      flightEasing = buildHeroFlightEasing(videoEndRatio, true);
    } else if (isForward) {
      // Якщо користувач випадково крутнув вгору з #solution і одразу повернув вниз —
      // швидко та відзивчиво повертаємо його назад пропорційно залишку відстані!
      flightDuration = Math.max(0.35, remainingRatio * 1.65);
      flightEasing = easeOutCubic;
    } else {
      // Повернення вгору на перший екран — швидке і чутливе
      flightDuration = Math.max(0.45, remainingRatio * HERO_RETURN_DURATION);
      flightEasing = easeOutCubic;
    }

    const activeLenis = lenisRef.current;
    if (activeLenis) {
      activeLenis.scrollTo(targetY, {
        duration: flightDuration,
        force: true,
        lock: true,
        easing: flightEasing,
        onComplete: () => {
          isGlidingRef.current = false;
        },
      });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
      setTimeout(() => {
        isGlidingRef.current = false;
      }, flightDuration * 1000);
    }
  }, []);

  // Direct Wheel & Touch Glider + 60fps Frame Scrub
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const PAGE_SECTION_INDEX = HERO_SNAP_POINTS.length;
    const TOTAL_SECTIONS = HERO_SNAP_POINTS.length + 1;

    const updateTargetFromScroll = () => {
      if (isGlidingRef.current) return;

      const nextSectionEl = document.querySelector(NEXT_SECTION_SELECTOR);
      if (nextSectionEl) {
        const nextRect = nextSectionEl.getBoundingClientRect();
        if (nextRect.top <= window.innerHeight * 0.4) {
          targetIndexRef.current = PAGE_SECTION_INDEX;
          return;
        }
      }
      targetIndexRef.current = 0;
    };

    let lastWheelTriggerTime = 0;
    const MIN_WHEEL_COOLDOWN_MS = 180;

    const handleHeroWheel = (e: WheelEvent) => {
      if (!HERO_SNAP_CONFIG.enabled) return;

      const nextSectionEl = document.querySelector(NEXT_SECTION_SELECTOR);
      const nextRect = nextSectionEl?.getBoundingClientRect();

      // Якщо користувач уже проскролив нижче початку блоку #solution — звичайний вільний скрол
      if (nextRect && nextRect.top < -12) {
        return;
      }

      // Якщо користувач стоїть на самому початку блоку #solution і крутить ВНИЗ — відпускаємо на білу сторінку
      const isAtNextSectionTop = nextRect ? nextRect.top <= 12 : false;
      if (isAtNextSectionTop && e.deltaY > 0) {
        return;
      }

      // Захист від випадкового мікро-скролу вгору на початку секції #solution:
      // ігноруємо слабку інерцію тачпада (< 24px), щоб не викидало назад у відео випадково
      if (isAtNextSectionTop && e.deltaY < 0 && Math.abs(e.deltaY) < 24) {
        e.preventDefault();
        return;
      }

      e.preventDefault();

      const absDelta = Math.abs(e.deltaY);
      if (absDelta < 8) return;

      const now = performance.now();
      if (now - lastWheelTriggerTime < MIN_WHEEL_COOLDOWN_MS) {
        return;
      }

      if (e.deltaY > 0) {
        lastWheelTriggerTime = now;
        if (targetIndexRef.current < TOTAL_SECTIONS - 1) {
          goToSection(targetIndexRef.current + 1, false);
        } else if (isGlidingRef.current) {
          // Захист від надмірного/випадкового скролу на першому екрані:
          // До 30% анімації (початковий підліт) прискорення повністю заблоковано,
          // щоб глядач не міг випадково пропустити всю красиву анімацію.
          if (progressRef.current < 0.30) {
            return;
          }
          // Тільки після 30% дозволяємо плавно прискорити доїзд у камін
          goToSection(TOTAL_SECTIONS - 1, true);
        }
        return;
      }

      if (e.deltaY < 0) {
        lastWheelTriggerTime = now;
        if (targetIndexRef.current > 0) {
          goToSection(targetIndexRef.current - 1, false);
        } else if (isGlidingRef.current) {
          // Якщо вже летимо вгору і користувач крутить ще раз — прискорюємо!
          goToSection(0, true);
        }
        return;
      }
    };

    let touchStartY = 0;
    let touchTriggered = false;

    const handleHeroTouchStart = (e: TouchEvent) => {
      touchStartY = e.touches[0]?.clientY ?? 0;
      touchTriggered = false;
    };

    const handleHeroTouchMove = (e: TouchEvent) => {
      if (!HERO_SNAP_CONFIG.enabled) return;

      const nextSectionEl = document.querySelector(NEXT_SECTION_SELECTOR);
      const nextRect = nextSectionEl?.getBoundingClientRect();

      if (nextRect && nextRect.top < -12) {
        return;
      }

      const touchY = e.touches[0]?.clientY ?? 0;
      const deltaY = touchStartY - touchY;

      const isAtNextSectionTop = nextRect ? nextRect.top <= 12 : false;
      if (isAtNextSectionTop && deltaY > 0) {
        return;
      }

      e.preventDefault();
      if (touchTriggered) return;

      if (Math.abs(deltaY) > 35) {
        touchTriggered = true;
        if (deltaY > 0) {
          if (targetIndexRef.current < TOTAL_SECTIONS - 1) {
            goToSection(targetIndexRef.current + 1, false);
          } else if (isGlidingRef.current && progressRef.current >= 0.30) {
            goToSection(TOTAL_SECTIONS - 1, true);
          }
        } else if (deltaY < 0 && targetIndexRef.current > 0) {
          goToSection(targetIndexRef.current - 1, false);
        }
      }
    };

    const handleHeroTouchEnd = () => {
      touchTriggered = false;
    };

    const handleScroll = () => {
      updateTargetFromScroll();
      const rect = container.getBoundingClientRect();
      const scrollableDistance = rect.height - window.innerHeight;
      if (scrollableDistance <= 0) return;

      const scrolled = -rect.top;
      const rawProgress = scrolled / scrollableDistance;
      const clamped = Math.max(0, Math.min(1, rawProgress));

      progressRef.current = clamped;
      targetFrameRef.current = clamped * (TOTAL_FRAMES - 1);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    window.addEventListener('wheel', handleHeroWheel, { passive: false });
    window.addEventListener('touchstart', handleHeroTouchStart, { passive: true });
    window.addEventListener('touchmove', handleHeroTouchMove, { passive: false });
    window.addEventListener('touchend', handleHeroTouchEnd, { passive: true });

    let unbindLenis: (() => void) | undefined;
    if (lenis) {
      unbindLenis = lenis.on('scroll', handleScroll);
    }

    handleScroll();

    const animate = () => {
      const diff = targetFrameRef.current - currentFrameRef.current;
      if (Math.abs(diff) > 0.0005) {
        currentFrameRef.current += diff * 0.26;
        const lerpedProgress = Math.max(
          0,
          Math.min(1, currentFrameRef.current / (TOTAL_FRAMES - 1))
        );
        progressRef.current = lerpedProgress;
        setProgress(lerpedProgress);

        const clampedExactFrame = Math.max(
          0,
          Math.min(TOTAL_FRAMES - 1, currentFrameRef.current)
        );
        drawFrame(clampedExactFrame);
      }
      rafIdRef.current = requestAnimationFrame(animate);
    };

    rafIdRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      window.removeEventListener('wheel', handleHeroWheel);
      window.removeEventListener('touchstart', handleHeroTouchStart);
      window.removeEventListener('touchmove', handleHeroTouchMove);
      window.removeEventListener('touchend', handleHeroTouchEnd);
      if (unbindLenis) unbindLenis();
      else if (lenis) lenis.off('scroll', handleScroll);
      if (rafIdRef.current) cancelAnimationFrame(rafIdRef.current);
    };
  }, [lenis, drawFrame, goToSection]);

  const startJourney = useCallback(() => {
    goToSection(1);
  }, [goToSection]);

  return {
    containerRef,
    canvasRef,
    progress,
    isReady,
    startJourney,
  };
}
