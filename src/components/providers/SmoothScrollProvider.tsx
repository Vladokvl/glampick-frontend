'use client';

import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';

export interface ScrollToOptions {
  offset?: number;
  duration?: number;
  immediate?: boolean;
  lock?: boolean;
  force?: boolean;
  easing?: (t: number) => number;
  onComplete?: () => void;
}

interface SmoothScrollContextType {
  lenis: Lenis | null;
  scrollTo: (target: number | string | HTMLElement, options?: ScrollToOptions) => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextType>({
  lenis: null,
  scrollTo: () => {},
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export function SmoothScrollProvider({ children }: { children: React.ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    // Lenis активний виключно на головній сторінці (лендінг) та на публічній сторінці комплексу (/locations/*)
    const isLenisAllowed = pathname === '/' || pathname === '/locations' || pathname.startsWith('/locations/');

    if (!isLenisAllowed) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      (window as unknown as { lenis?: Lenis }).lenis = undefined;
      setLenis(null);

      // Скидаємо класи та inline-стилі Lenis, повертаючи браузеру 100% нативний скрол
      document.documentElement.classList.remove('lenis', 'lenis-smooth', 'lenis-scrolling', 'lenis-stopped');
      document.body.classList.remove('lenis', 'lenis-smooth', 'lenis-scrolling', 'lenis-stopped');
      document.documentElement.style.scrollBehavior = '';
      return;
    }

    document.documentElement.style.scrollBehavior = 'auto';

    const instance = new Lenis({
      autoRaf: true,
      respectReducedMotion: false,
      smoothWheel: true,
      lerp: 0.1,
      wheelMultiplier: 1.0,
      touchMultiplier: 1.5,
      infinite: false,
    });

    lenisRef.current = instance;
    (window as unknown as { lenis?: Lenis }).lenis = instance;
    setLenis(instance);

    return () => {
      instance.destroy();
      lenisRef.current = null;
      (window as unknown as { lenis?: Lenis }).lenis = undefined;
      document.documentElement.classList.remove('lenis', 'lenis-smooth', 'lenis-scrolling', 'lenis-stopped');
      document.body.classList.remove('lenis', 'lenis-smooth', 'lenis-scrolling', 'lenis-stopped');
      document.documentElement.style.scrollBehavior = '';
      setLenis(null);
    };
  }, [pathname]);

  const scrollTo = (target: number | string | HTMLElement, options?: ScrollToOptions) => {
    const activeLenis = lenisRef.current || lenis;
    if (activeLenis) {
      activeLenis.scrollTo(target, options);
    } else {
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'smooth' });
      } else if (typeof target === 'string') {
        const el = document.querySelector(target);
        el?.scrollIntoView({ behavior: 'smooth' });
      } else if (target instanceof HTMLElement) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
      if (options?.onComplete) {
        setTimeout(options.onComplete, (options.duration ?? 1) * 1000);
      }
    }
  };

  return (
    <SmoothScrollContext.Provider value={{ lenis, scrollTo }}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export default SmoothScrollProvider;
