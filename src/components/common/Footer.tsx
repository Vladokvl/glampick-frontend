'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
    <footer className="border-t border-[#161618]/12 bg-[#EFECE4] text-[#161618]/75">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
          {/* Бренд та опис */}
          <div className="md:col-span-5 space-y-4">
            <GlamPickLogo
              variant="full"
              tone="basalt"
              size="md"
              subtitle="Система бронювань для баз відпочинку"
              href="/"
            />
            <p className="max-w-sm text-sm text-[#161618]/70 leading-relaxed">
              Єдина система управління добовим проживанням, погодинним розкладом додаткових локацій та онлайн-оплатами для баз відпочинку, заміських комплексів і глемпінгів.
            </p>
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#161618]/80 pt-1">
              <span>• Прямі виплати на ваш ФОП</span>
              <span>• 0% комісії сервісу</span>
            </div>
          </div>

          {/* Навігація по платформі */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#161618] mb-4">
              Система
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/#solution" className="hover:text-[#8C6D0F] transition-colors">
                  Чому обирають нас
                </Link>
              </li>
              <li>
                <Link href="/#features" className="hover:text-[#8C6D0F] transition-colors">
                  Гібридна шахматка
                </Link>
              </li>
              <li>
                <Link href="/#showcase" className="hover:text-[#8C6D0F] transition-colors">
                  Мобільна вітрина гостя
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="hover:text-[#8C6D0F] transition-colors font-medium">
                  Тарифи та умови
                </Link>
              </li>
              <li>
                <Link href="/my-booking" className="hover:text-[#8C6D0F] transition-colors">
                  Перевірка броні гостем
                </Link>
              </li>
            </ul>
          </div>

          {/* Для власників */}
          <div className="md:col-span-4">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-[#161618] mb-4">
              Власникам локацій
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/register"
                  className="inline-block text-[#161618] font-bold underline underline-offset-4 decoration-[#C09A18] hover:text-[#8C6D0F] transition-colors"
                >
                  Підключити локацію безкоштовно →
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#8C6D0F] transition-colors">
                  Вхід до кабінету хоста
                </Link>
              </li>
              <li className="text-xs text-[#161618]/55 pt-1 leading-relaxed">
                Запуск власної сторінки бронювань за 10 хвилин. До 3 об’єктів на локації — 0 ₴ назавжди.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-[#161618]/10 pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-[#161618]/60 gap-4">
          <p className="font-mono">
            © {new Date().getFullYear()} GlamPick. Система прямих бронювань для заміського відпочинку.
          </p>
          <div className="flex flex-wrap items-center gap-5 text-xs">
            <Link href="/terms" className="hover:text-[#161618] transition-colors">
              Публічна оферта
            </Link>
            <Link href="/privacy" className="hover:text-[#161618] transition-colors">
              Політика конфіденційності
            </Link>
            <Link href="/refund" className="hover:text-[#161618] transition-colors">
              Повернення коштів
            </Link>
            <Link href="/contacts" className="hover:text-[#161618] transition-colors">
              Контакти та реквізити
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
