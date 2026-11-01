'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  MapPin,
  Home,
  Flame,
  CalendarCheck2,
  CalendarRange,
  Tags,
  Settings,
  CreditCard,
  LogOut,
  ArrowUpRight,
  Plus,
  Menu,
  X,
  ChevronDown,
  Building2,
  ShieldAlert,
  ArrowLeft,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useSubscription } from '@/hooks/useSubscription';
import { useHostLocation } from '@/hooks/useHostLocation';
import { Badge } from '@/components/ui/badge';
import { CreateLocationModal } from '@/components/modals/CreateLocationModal';
import { GlamPickLogo } from '@/components/brand/GlamPickLogo';

export default function HostLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { tier, daysRemaining, isExpired } = useSubscription();
  const {
    locationId,
    location,
    locations,
    setActiveLocationId,
    refetchLocations,
  } = useHostLocation();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCreateLocationOpen, setIsCreateLocationOpen] = useState(false);

  const navItems = [
    { href: '/dashboard', label: 'Огляд комплексу', icon: LayoutDashboard },
    { href: '/dashboard/location', label: 'Профіль комплексу', icon: MapPin },
    { href: '/dashboard/accommodations', label: 'Проживання та номери', icon: Home },
    { href: '/dashboard/services', label: 'Послуги', icon: Flame },
    { href: '/dashboard/orders', label: 'Замовлення', icon: CalendarCheck2 },
    { href: '/dashboard/calendar', label: 'Календар зайнятості', icon: CalendarRange },
    { href: '/dashboard/pricing', label: 'Тарифи та знижки', icon: Tags },
    { href: '/dashboard/settings', label: 'Налаштування та ФОП', icon: Settings },
    { href: '/dashboard/billing', label: 'Тарифний план', icon: CreditCard, highlight: true },
  ];

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-[#ECECEE] flex flex-col lg:flex-row text-[#1A1A1E]">
      {/* Mobile Header Bar */}
      <div className="lg:hidden flex items-center justify-between bg-[#1A1A1E] text-white px-4 py-3 border-b border-white/10 shrink-0">
        <GlamPickLogo
          variant="full"
          tone="white"
          size="sm"
          subtitle={location?.name || 'Керування'}
          href="/dashboard"
        />
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg text-stone-300 hover:bg-white/10 transition-colors"
          aria-label="Меню кабінету"
        >
          {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Sidebar */}
      <aside
        className={`${
          isMobileMenuOpen
            ? 'fixed inset-x-0 top-[53px] bottom-0 z-40 flex'
            : 'hidden'
        } lg:flex lg:sticky lg:top-0 lg:h-screen lg:max-h-screen w-full lg:w-72 bg-[#1A1A1E] text-stone-200 flex-col shrink-0 border-r border-white/10`}
      >
        {/* Brand (Desktop) */}
        <div className="hidden lg:flex p-5 border-b border-white/10 items-center justify-between shrink-0">
          <GlamPickLogo
            variant="full"
            tone="white"
            size="md"
            subtitle="Панель власника комплексу"
            href="/dashboard"
          />
        </div>

        {/* Active Complex Switcher */}
        <div className="px-3.5 pt-4 pb-2 shrink-0">
          <div className="flex items-center justify-between mb-1.5 px-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
              <Building2 className="h-3 w-3 text-[#C09A18]" />
              <span>Активний комплекс</span>
            </span>
            <button
              type="button"
              onClick={() => setIsCreateLocationOpen(true)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#C09A18] hover:text-[#d4aa1b] transition-colors cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              <span>Новий</span>
            </button>
          </div>

          <div className="relative">
            <select
              value={locationId || ''}
              onChange={(e) => setActiveLocationId(e.target.value)}
              className="w-full appearance-none rounded-xl bg-[#2D2A26] border border-white/10 px-3 py-2.5 pr-8 text-xs font-semibold text-white focus:border-[#C09A18] focus:outline-none transition-colors cursor-pointer"
            >
              {locations.map((loc) => {
                const ownerName = loc.owner?.name || loc.owner?.email;
                return (
                  <option key={loc.id} value={loc.id} className="bg-[#1A1A1E] text-white">
                    {loc.name} ({loc.city}){user?.role === 'SUPER_ADMIN' && ownerName ? ` • [${ownerName}]` : ''}
                  </option>
                );
              })}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#C09A18]" />
          </div>
        </div>

        {/* Navigation (9 tabs) */}
        <nav className="flex-1 px-3 py-3 space-y-1 overflow-y-auto min-h-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/dashboard'
                ? pathname === '/dashboard'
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
                <Icon
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    isActive
                      ? 'text-[#C09A18]'
                      : item.highlight
                      ? 'text-[#C09A18]'
                      : 'text-stone-400'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Pinned Bottom Footer Section */}
        <div className="shrink-0 mt-auto">
          {/* Subscription Status Card in Sidebar */}
          <div className="p-3.5 mx-3 mb-2 rounded-xl bg-[#2D2A26] border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-xs text-stone-300">Поточний тариф:</span>
              <Badge
                variant="secondary"
                className={
                  tier === 'EXTENDED'
                    ? 'bg-[#C09A18] text-[#1A1A1E] font-bold text-[10px]'
                    : tier === 'STANDARD'
                    ? 'bg-stone-200 text-[#1A1A1E] font-bold text-[10px]'
                    : 'bg-[#1A1A1E] text-stone-300 border border-white/15 text-[10px]'
                }
              >
                {tier}
              </Badge>
            </div>
            {tier !== 'FREE' && (
              <p className="text-[11px] text-stone-300 mt-1.5 tabular-nums">
                {isExpired ? (
                  <span className="text-red-400 font-bold">Термін дії закінчився</span>
                ) : (
                  `Активний ще ${daysRemaining} дн.`
                )}
              </p>
            )}
            <Link
              href="/dashboard/billing"
              onClick={() => setIsMobileMenuOpen(false)}
              className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#C09A18] hover:text-[#d4aa1b] transition-colors"
            >
              <span>Керувати підпискою</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Footer actions */}
          <div className="p-4 border-t border-white/10 space-y-2 bg-[#141417]">
            {user?.role === 'SUPER_ADMIN' && (
              <Link
                href="/admin"
                className="flex items-center justify-between p-2.5 rounded-xl bg-[#C09A18]/15 border border-[#C09A18]/40 text-xs font-bold text-[#C09A18] hover:bg-[#C09A18]/25 transition-colors shadow-xs"
              >
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4" />
                  <span>Супер-Адмін портал</span>
                </div>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}

            <div className="px-2 py-0.5">
              <p className="text-xs font-semibold text-white truncate">
                {user?.name || (user?.role === 'SUPER_ADMIN' ? 'Супер-Адміністратор' : 'Власник комплексу')}
              </p>
              <p className="text-[11px] text-stone-400 truncate">
                {user?.email || 'admin@glampick.ua'}
              </p>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Link
                href={locationId ? `/locations/${locationId}` : '/'}
                className="flex-1 text-center px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#2D2A26] text-stone-200 hover:bg-[#383430] hover:text-white border border-white/10 transition-colors"
              >
                Вітрина комплексу
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-stone-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                title="Вийти з акаунту"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Вийти</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Host Content Area */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-6xl">
          {/* Super Admin Impersonation Context Banner */}
          {user?.role === 'SUPER_ADMIN' && (
            <div className="mb-6 rounded-2xl bg-[#1A1A1E] border border-[#C09A18]/40 p-4 shadow-xl text-white">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C09A18]/20 border border-[#C09A18]/30 text-[#C09A18] shrink-0">
                    <ShieldAlert className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#C09A18]">
                        Режим супер-адміна
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#C09A18] text-[#1A1A1E]">
                        MASTER CONTROL
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-white mt-0.5">
                      Керування комплексом: <span className="text-[#ECECEE] font-bold underline decoration-[#C09A18]">{location?.name || 'Обраний комплекс'}</span>
                      {location?.owner && (
                        <span className="text-stone-400 font-normal ml-2">
                          (Власник: {location.owner.name || location.owner.email})
                        </span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
                  {/* Quick location switcher right in banner */}
                  <div className="relative">
                    <select
                      value={locationId || ''}
                      onChange={(e) => setActiveLocationId(e.target.value)}
                      className="appearance-none rounded-xl bg-[#2D2A26] border border-white/20 pl-3 pr-8 py-2 text-xs font-semibold text-white focus:border-[#C09A18] focus:outline-none cursor-pointer"
                    >
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.id} className="bg-[#1A1A1E] text-white">
                          {loc.name} {loc.owner?.name ? `(${loc.owner.name})` : ''}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#C09A18]" />
                  </div>

                  {/* Return to Super Admin Portal */}
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#ECECEE] text-[#1A1A1E] hover:bg-white transition-colors shadow-xs"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>До Супер-Адмінки</span>
                  </Link>
                </div>
              </div>
            </div>
          )}

          {children}
        </div>
      </main>

      <CreateLocationModal
        isOpen={isCreateLocationOpen}
        onOpenChange={setIsCreateLocationOpen}
        onSuccess={(newLoc) => {
          refetchLocations();
          if (newLoc?.id) {
            setActiveLocationId(newLoc.id);
          }
        }}
      />
    </div>
  );
}
