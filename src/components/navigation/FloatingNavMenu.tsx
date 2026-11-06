'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { useSmoothScroll } from '@/components/providers/SmoothScrollProvider';

interface NavItem {
  label: string;
  href: string;
  isAnchor?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Чому ми', href: '#solution', isAnchor: true },
  { label: 'Можливості', href: '#features', isAnchor: true },
  { label: 'Вітрина гостя', href: '#showcase', isAnchor: true },
  { label: 'Часті запитання', href: '#faq', isAnchor: true },
];

export function FloatingNavMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const { isAuthenticated } = useAuthStore();
  const { scrollTo } = useSmoothScroll();

  const isHome = pathname === '/';

  // Закриття меню при переході між сторінками
  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  // Закриття при кліку поза межами меню
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Закриття по клавіші Escape
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  // Плавний перехід до якірних секцій через Lenis
  const handleItemClick = (e: React.MouseEvent<HTMLAnchorElement>, item: NavItem) => {
    if (item.isAnchor && isHome) {
      e.preventDefault();
      setIsOpen(false);
      scrollTo(item.href, { duration: 1.0 });
    } else {
      setIsOpen(false);
    }
  };

  return (
    <div ref={menuRef} className="fixed top-5 right-5 sm:right-8 z-50 flex items-center">
      {/* Кнопка виклику меню (фіксована ширина w-28 sm:w-32, щоб розмір не стрибав від тексту) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Закрити меню навігації' : 'Відкрити меню навігації'}
        aria-expanded={isOpen}
        aria-controls="floating-nav-panel"
        className={`group relative flex items-center justify-center gap-2.5 w-28 sm:w-32 h-11 sm:h-12 rounded-full backdrop-blur-xl border transition-all duration-300 cursor-pointer shadow-2xl active:scale-95 ${
          isOpen
            ? 'bg-[#18181D]/95 border-[#C09A18]/50 text-white shadow-[0_0_20px_rgba(192,154,24,0.25)]'
            : 'bg-[#111115]/80 hover:bg-[#18181D]/90 border-white/15 hover:border-white/30 text-stone-200 hover:text-white'
        }`}
      >
        <span className="w-12 text-center text-[11px] sm:text-xs font-bold tracking-widest uppercase select-none">
          {isOpen ? 'Закрити' : 'Меню'}
        </span>

        {/* Анімована іконка трансформації бургер -> хрестик */}
        <span className="w-4 h-4 relative flex items-center justify-center text-[#C09A18]" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            className={`w-full h-full transition-transform duration-300 ${isOpen ? 'rotate-90' : 'rotate-0'}`}
          >
            {/* Верхня лінія */}
            <line
              x1="4"
              y1="12"
              x2="20"
              y2="12"
              style={{
                transformOrigin: '12px 12px',
                transform: isOpen ? 'translateY(0) rotate(45deg)' : 'translateY(-5px)',
                transition: 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
            {/* Середня лінія */}
            <line
              x1="4"
              y1="12"
              x2="20"
              y2="12"
              style={{
                transformOrigin: '12px 12px',
                transform: isOpen ? 'scaleX(0)' : 'scaleX(1)',
                opacity: isOpen ? 0 : 1,
                transition: 'transform 0.2s ease, opacity 0.2s ease',
              }}
            />
            {/* Нижня лінія */}
            <line
              x1="4"
              y1="12"
              x2="20"
              y2="12"
              style={{
                transformOrigin: '12px 12px',
                transform: isOpen ? 'translateY(0) rotate(-45deg)' : 'translateY(5px)',
                transition: 'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)',
              }}
            />
          </svg>
        </span>
      </button>

      {/* Плаваюча glassmorphic-панель посилань */}
      <nav
        id="floating-nav-panel"
        aria-label="Головна навігація"
        aria-hidden={!isOpen}
        className={`absolute right-0 sm:right-[calc(100%+0.75rem)] top-[calc(100%+0.6rem)] sm:top-1/2 sm:-translate-y-1/2 flex flex-col sm:flex-row items-stretch sm:items-center gap-1 sm:gap-2 p-2 sm:p-2.5 rounded-2xl bg-[#0F0F13]/92 backdrop-blur-2xl border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.6)] whitespace-nowrap transition-all duration-300 origin-top-right sm:origin-right ${
          isOpen
            ? 'opacity-100 scale-100 pointer-events-auto translate-x-0'
            : 'opacity-0 scale-95 pointer-events-none translate-y-2 sm:translate-y-0 sm:translate-x-3'
        }`}
      >
        {/* Навігаційні посилання */}
        {NAV_ITEMS.map((item) => (
          <a
            key={item.href}
            href={item.href}
            onClick={(e) => handleItemClick(e, item)}
            className="flex items-center px-3.5 py-2 rounded-xl text-xs font-semibold text-stone-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            {item.label}
          </a>
        ))}

        {/* Розділювач */}
        <div className="h-px sm:h-5 w-full sm:w-px bg-white/10 my-1 sm:my-0" />

        {/* Кнопки авторизації / дії */}
        <div className="flex items-center gap-2 pt-1 sm:pt-0">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              onClick={() => setIsOpen(false)}
              className="flex-1 sm:flex-initial flex items-center justify-center px-4 py-2 rounded-xl text-xs font-bold text-[#1A1A1E] bg-[#C09A18] hover:bg-[#d4ab1e] transition-colors shadow-sm"
            >
              Кабінет
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                onClick={() => setIsOpen(false)}
                className="flex-1 sm:flex-initial flex items-center justify-center px-3 py-2 rounded-xl text-xs font-semibold text-stone-300 hover:text-white hover:bg-white/10 transition-colors"
              >
                Увійти
              </Link>
              <Link
                href="/register"
                onClick={() => setIsOpen(false)}
                className="flex-1 sm:flex-initial flex items-center justify-center px-4 py-2 rounded-xl text-xs font-bold text-[#1A1A1E] bg-[#C09A18] hover:bg-[#d4ab1e] transition-transform active:scale-95 shadow-sm"
              >
                Підключити
              </Link>
            </>
          )}
        </div>
      </nav>
    </div>
  );
}
