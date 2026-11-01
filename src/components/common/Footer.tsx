'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShieldCheck, CreditCard, Sparkles, CheckCircle2 } from 'lucide-react';
import { GlamPickLogo } from '@/components/brand/GlamPickLogo';

export function Footer() {
  const pathname = usePathname();

  // Приховуємо на адмінці, кабінеті хоста, білих вітринах та воронці бронювання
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

  return (
    <footer className="border-t border-[#1A1A1E]/10 bg-[#ECECEE] text-[#1A1A1E]/70 mt-20">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Brand & mission */}
          <div className="md:col-span-5 space-y-4">
            <GlamPickLogo
              variant="full"
              tone="basalt"
              size="md"
              subtitle="SaaS-платформа бронювання відпочинку"
              href="/"
            />
            <p className="max-w-sm text-sm text-[#1A1A1E]/70 leading-relaxed">
              Спеціалізована система бронювання та управління для глемпінгів, геокуполів, котеджів і карпатських чанів. Захист від овербукінгу та персональна вітрина для ваших гостей.
            </p>
            <div className="flex flex-wrap items-center gap-5 text-xs text-[#1A1A1E]/80 pt-2">
              <span className="flex items-center gap-1.5 font-medium">
                <ShieldCheck className="h-4 w-4 text-[#C09A18]" />
                Прямі виплати на ваш ФОП
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <CheckCircle2 className="h-4 w-4 text-[#C09A18]" />
                0% комісії сервісу
              </span>
            </div>
          </div>

          {/* Product links */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1E] mb-3.5">
              Платформа
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/#features" className="hover:text-[#C09A18] transition-colors">
                  Можливості системи
                </Link>
              </li>
              <li>
                <Link href="/#solution" className="hover:text-[#C09A18] transition-colors">
                  Специфіка чанів і куполів
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-[#C09A18] transition-colors font-medium">
                  Тарифи та підключення
                </Link>
              </li>
              <li>
                <Link href="/my-booking" className="hover:text-[#C09A18] transition-colors">
                  Пошук замовлення гостем
                </Link>
              </li>
            </ul>
          </div>

          {/* For Owners */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1A1A1E] mb-3.5">
              Для власників локацій
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/register" className="inline-flex items-center gap-1.5 text-[#1A1A1E] font-bold hover:text-[#C09A18] transition-colors">
                  <Sparkles className="h-3.5 w-3.5 text-[#C09A18]" />
                  Підключити комплекс безкоштовно
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#C09A18] transition-colors">
                  Вхід до кабінету хоста
                </Link>
              </li>
              <li className="text-xs text-[#1A1A1E]/50 pt-1">
                Швидкий старт за 5 хвилин без очікування модерації.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-[#1A1A1E]/10 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-[#1A1A1E]/60 gap-4">
          <p className="tabular-nums">© {new Date().getFullYear()} GlamPick. Система бронювання заміського відпочинку.</p>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <Link href="/terms" className="hover:text-[#1A1A1E] transition-colors">Публічна оферта</Link>
            <Link href="/privacy" className="hover:text-[#1A1A1E] transition-colors">Політика конфіденційності</Link>
            <Link href="/refund" className="hover:text-[#1A1A1E] transition-colors">Повернення коштів</Link>
            <Link href="/contacts" className="hover:text-[#1A1A1E] transition-colors">Контакти та реквізити</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
