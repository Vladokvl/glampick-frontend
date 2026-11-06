'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { KeyRound, LayoutDashboard, Sparkles } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { GlamPickLogo } from '@/components/brand/GlamPickLogo';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';
import { FloatingNavMenu } from '@/components/navigation/FloatingNavMenu';

export function Header() {
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuthStore();
  const { scrollTo } = useSmoothScroll();
  const [isDarkHero, setIsDarkHero] = useState<boolean>(pathname === '/');

  const isHome = pathname === '/';

  useEffect(() => {
    if (!isHome) {
      setIsDarkHero(false);
      return;
    }

    const checkScroll = () => {
      // In the hero container (approx 4.1 viewports height)
      const threshold = window.innerHeight * 3.8;
      setIsDarkHero(window.scrollY < threshold);
    };

    checkScroll();
    window.addEventListener('scroll', checkScroll, { passive: true });
    return () => window.removeEventListener('scroll', checkScroll);
  }, [isHome]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    if (isHome) {
      e.preventDefault();
      scrollTo(targetId, { duration: 1.2 });
    }
  };

  // Приховуємо глобальний SaaS-хедер на адмінці, кабінеті хоста та білих вітринах/воронці бронювання
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/admin') ||
    pathname.startsWith('/locations') ||
    pathname.startsWith('/book') ||
    pathname.startsWith('/checkout') ||
    pathname.startsWith('/booking')
  ) {
    return null;
  }

  // На головній сторінці (Hero) використовуємо плаваюче мінімалістичне меню
  if (isHome) {
    return <FloatingNavMenu />;
  }

  const isDark = isHome && isDarkHero;

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-300 backdrop-blur-md ${
        isDark
          ? 'border-b border-white/10 bg-[#0D0D10]/85 text-white'
          : 'border-b border-[#1A1A1E]/10 bg-[#ECECEE]/95 text-[#1A1A1E]'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <GlamPickLogo
          variant="full"
          tone={isDark ? 'white' : 'basalt'}
          size="md"
          subtitle="SaaS для глемпінгів і чанів"
          href="/"
        />

        {/* Navigation */}
        <nav
          className={`hidden md:flex items-center gap-7 text-xs font-bold uppercase tracking-wider transition-colors duration-300 ${
            isDark ? 'text-stone-300/80' : 'text-[#1A1A1E]/70'
          }`}
        >
          {isHome ? (
            <>
              <a
                href="#features"
                onClick={(e) => handleNavClick(e, '#features')}
                className="transition-colors hover:text-[#C09A18] cursor-pointer"
              >
                Можливості
              </a>
              <a
                href="#solution"
                onClick={(e) => handleNavClick(e, '#solution')}
                className="transition-colors hover:text-[#C09A18] cursor-pointer"
              >
                Специфіка чанів
              </a>
              <a
                href="#showcase"
                onClick={(e) => handleNavClick(e, '#showcase')}
                className="transition-colors hover:text-[#C09A18] cursor-pointer"
              >
                Вітрина гостя
              </a>
              <a
                href="#pricing"
                onClick={(e) => handleNavClick(e, '#pricing')}
                className="transition-colors hover:text-[#C09A18] cursor-pointer"
              >
                Тарифи
              </a>
            </>
          ) : (
            <>
              <Link href="/#features" className="transition-colors hover:text-[#C09A18]">
                Можливості
              </Link>
              <Link href="/#solution" className="transition-colors hover:text-[#C09A18]">
                Специфіка чанів
              </Link>
              <Link
                href="/pricing"
                className={`transition-colors hover:text-[#C09A18] ${
                  pathname === '/pricing' ? (isDark ? 'text-white font-extrabold' : 'text-[#1A1A1E] font-extrabold') : ''
                }`}
              >
                Тарифи
              </Link>
            </>
          )}
          <Link
            href="/my-booking"
            className={`transition-colors hover:text-[#C09A18] ${
              pathname === '/my-booking' ? (isDark ? 'text-white font-extrabold' : 'text-[#1A1A1E] font-extrabold') : ''
            }`}
          >
            Пошук замовлення
          </Link>
        </nav>

        {/* Action buttons */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Button
              asChild
              variant="default"
              size="sm"
              className={`gap-1.5 rounded-xl shadow-xs ${
                isDark ? 'bg-white/10 hover:bg-white/20 text-white border border-white/10' : 'bg-[#1A1A1E] hover:bg-[#2D2A26] text-white'
              }`}
            >
              <Link href={user?.role === 'SUPER_ADMIN' ? '/admin' : '/dashboard'}>
                <LayoutDashboard className="h-4 w-4 text-[#C09A18]" />
                <span>Кабінет ({user?.name?.split(' ')[0] || 'Хост'})</span>
              </Link>
            </Button>
          ) : (
            <div className="flex items-center gap-2">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className={`text-xs font-semibold rounded-xl cursor-pointer ${
                  isDark
                    ? 'text-stone-300 hover:text-white hover:bg-white/10'
                    : 'text-[#1A1A1E] hover:bg-[#1A1A1E]/5'
                }`}
              >
                <Link href="/login">
                  <KeyRound className="h-3.5 w-3.5 mr-1 text-[#C09A18]" />
                  <span>Вхід</span>
                </Link>
              </Button>
              <Button
                asChild
                size="sm"
                className="gap-1.5 bg-[#C09A18] hover:bg-[#A88410] text-[#1A1A1E] font-bold text-xs rounded-xl shadow-xs cursor-pointer"
              >
                <Link href="/register">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Підключити локацію</span>
                </Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;


