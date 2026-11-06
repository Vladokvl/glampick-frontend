'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ShieldAlert,
  Users,
  Building2,
  Receipt,
  LayoutDashboard,
  LogOut,
  ArrowUpRight,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { Badge } from '@/components/ui/badge';
import { GlamPickLogo } from '@/components/brand/GlamPickLogo';

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isLoading, logout } = useAuthStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isLoggingOutRef = React.useRef(false);

  useEffect(() => {
    if (!isLoading && !isLoggingOutRef.current) {
      if (!isAuthenticated || user?.role !== 'SUPER_ADMIN') {
        router.replace('/?auth=login');
      }
    }
  }, [isLoading, isAuthenticated, user, router, pathname]);

  if (isLoading || !user || user.role !== 'SUPER_ADMIN') {
    return (
      <div className="min-h-screen bg-[#1A1A1E] flex flex-col items-center justify-center text-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-600 border-t-[#C5A880]" />
        <p className="mt-4 text-xs font-mono uppercase tracking-widest text-stone-400">
          Перевірка прав доступу...
        </p>
      </div>
    );
  }

  const navItems = [
    { href: '/admin', label: 'Огляд платформи', icon: LayoutDashboard },
    { href: '/admin/users', label: 'Користувачі та Хости', icon: Users },
    { href: '/admin/locations', label: 'Всі комплекси', icon: Building2 },
    { href: '/admin/subscriptions', label: 'Підписки та Білінг', icon: Receipt },
  ];

  const handleLogout = async () => {
    isLoggingOutRef.current = true;
    await logout();
    router.replace('/');
  };

  return (
    <div className="min-h-screen bg-[#ECECEE] flex flex-col md:flex-row text-[#1A1A1E]">
      {/* Mobile Header Bar */}
      <div className="md:hidden flex items-center justify-between bg-[#1A1A1E] text-white px-4 py-3 border-b border-white/10 shrink-0">
        <GlamPickLogo
          variant="full"
          tone="white"
          size="sm"
          subtitle="Супер-Адміністратор"
          href="/admin"
        />
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg text-stone-300 hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Меню адмінки"
        >
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Sidebar - Sticky, Fixed Height, Scrollable Middle, Permanently Pinned Footer */}
      <aside
        className={`${
          isMobileMenuOpen
            ? 'fixed inset-x-0 top-[53px] bottom-0 z-40 flex'
            : 'hidden'
        } md:flex md:sticky md:top-0 md:h-screen md:max-h-screen w-full md:w-72 bg-[#1A1A1E] text-stone-200 flex-col shrink-0 border-r border-white/10`}
      >
        {/* Brand Header (Desktop) - shrink-0 */}
        <div className="hidden md:flex p-5 border-b border-white/10 items-center justify-between shrink-0">
          <GlamPickLogo
            variant="full"
            tone="white"
            size="md"
            subtitle="Супер-Адміністратор"
            href="/admin"
          />
        </div>

        {/* Scrollable Middle Container */}
        <div className="flex-1 flex flex-col overflow-y-auto min-h-0">
          {/* Super Admin Status Card */}
          <div className="p-3.5 mx-3.5 my-4 rounded-xl bg-[#2D2A26] border border-[#C09A18]/30 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-xs text-stone-300">Рівень доступу:</span>
              <Badge className="bg-[#C09A18] text-[#1A1A1E] font-bold border-none text-[10px]">
                SUPER_ADMIN
              </Badge>
            </div>
            <p className="text-[11px] text-stone-400 mt-1.5 truncate">
              {user?.email || 'admin@glampick.ua'}
            </p>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 space-y-1 pb-4">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === '/admin'
                  ? pathname === '/admin'
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-[#2D2A26] text-white shadow-xs border-l-2 border-[#C09A18] rounded-l-none pl-3 font-semibold'
                      : 'text-stone-300 hover:bg-[#252529] hover:text-white'
                  }`}
                >
                  <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#C09A18]' : 'text-stone-400'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Permanently Pinned Footer Actions - shrink-0 */}
        <div className="p-4 border-t border-white/10 space-y-2 bg-[#141417] shrink-0">
          <Link
            href="/dashboard"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold bg-[#2D2A26] text-white hover:bg-[#383430] border border-white/10 transition-colors"
          >
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#C09A18]" />
              <span>Кабінет хоста (комплекси)</span>
            </div>
            <ArrowUpRight className="h-3.5 w-3.5 text-stone-400" />
          </Link>

          <div className="flex items-center justify-between pt-2 px-1 text-xs">
            <Link
              href="/"
              target="_blank"
              className="text-stone-400 hover:text-white inline-flex items-center gap-1 transition-colors"
            >
              <span>Головна сайту</span>
              <ExternalLink className="h-3 w-3" />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 text-stone-400 hover:text-red-400 transition-colors cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Вийти</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
