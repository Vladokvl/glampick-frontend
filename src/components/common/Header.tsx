'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { KeyRound, LayoutDashboard, Sparkles, ArrowRight } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { GlamPickLogo } from '@/components/brand/GlamPickLogo';

export function Header() {
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuthStore();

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

  const isHome = pathname === '/';

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#1A1A1E]/10 bg-[#ECECEE]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <GlamPickLogo
          variant="full"
          tone="basalt"
          size="md"
          subtitle="SaaS для глемпінгів і чанів"
          href="/"
        />

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-7 text-xs font-bold uppercase tracking-wider text-[#1A1A1E]/70">
          {isHome ? (
            <>
              <a href="#features" className="transition-colors hover:text-[#C09A18]">
                Можливості
              </a>
              <a href="#solution" className="transition-colors hover:text-[#C09A18]">
                Специфіка чанів
              </a>
              <a href="#showcase" className="transition-colors hover:text-[#C09A18]">
                Вітрина гостя
              </a>
              <a href="#pricing" className="transition-colors hover:text-[#C09A18]">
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
              <Link href="/pricing" className={`transition-colors hover:text-[#C09A18] ${pathname === '/pricing' ? 'text-[#1A1A1E] font-extrabold' : ''}`}>
                Тарифи
              </Link>
            </>
          )}
          <Link
            href="/my-booking"
            className={`transition-colors hover:text-[#C09A18] ${
              pathname === '/my-booking' ? 'text-[#1A1A1E] font-extrabold' : ''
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
              className="gap-1.5 bg-[#1A1A1E] hover:bg-[#2D2A26] text-white rounded-xl shadow-xs"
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
                className="text-xs font-semibold text-[#1A1A1E] hover:bg-[#1A1A1E]/5 rounded-xl cursor-pointer"
              >
                <Link href="/login">
                  <KeyRound className="h-3.5 w-3.5 mr-1 text-stone-500" />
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
