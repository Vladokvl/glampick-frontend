'use client';

import React, { useState, useEffect } from 'react';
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
  LogOut,
  ArrowUpRight,
  Plus,
  Menu,
  X,
  Building2,
  ShieldAlert,
  Search,
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { useHostLocation } from '@/hooks/useHostLocation';
import { CreateLocationModal } from '@/components/modals/CreateLocationModal';
import { LocationSearchModal } from '@/components/modals/LocationSearchModal';
import { GlamPickLogo } from '@/components/brand/GlamPickLogo';

export default function HostLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isLoading, logout } = useAuthStore();
  const {
    locationId,
    location,
    locations,
    setActiveLocationId,
    refetchLocations,
  } = useHostLocation();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCreateLocationOpen, setIsCreateLocationOpen] = useState(false);
  const [isLocationSelectOpen, setIsLocationSelectOpen] = useState(false);
  const isLoggingOutRef = React.useRef(false);

  useEffect(() => {
    if (!isLoading && !isLoggingOutRef.current) {
      if (!isAuthenticated || (user?.role !== 'HOST' && user?.role !== 'SUPER_ADMIN')) {
        router.replace('/?auth=login');
      }
    }
  }, [isLoading, isAuthenticated, user, router, pathname]);

  if (isLoading || !user || (user.role !== 'HOST' && user.role !== 'SUPER_ADMIN')) {
    return (
      <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center text-stone-800">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-300 border-t-emerald-700" />
        <p className="mt-4 text-xs font-mono uppercase tracking-widest text-stone-500">
          Завантаження кабінету...
        </p>
      </div>
    );
  }

  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  const navItems = [
    { href: '/dashboard', label: 'Огляд комплексу', icon: LayoutDashboard },
    { href: '/dashboard/location', label: 'Профіль комплексу', icon: MapPin },
    { href: '/dashboard/accommodations', label: 'Проживання та номери', icon: Home },
    { href: '/dashboard/services', label: 'Послуги', icon: Flame },
    { href: '/dashboard/orders', label: 'Замовлення', icon: CalendarCheck2 },
    { href: '/dashboard/calendar', label: 'Календар зайнятості', icon: CalendarRange },
    { href: '/dashboard/pricing', label: 'Тарифи та знижки', icon: Tags },
    { href: '/dashboard/settings', label: 'Налаштування та ФОП', icon: Settings },
  ];

  const handleLogout = async () => {
    isLoggingOutRef.current = true;
    await logout();
    router.replace('/');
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

        {/* Active Complex Switcher - Modern Searchable Card */}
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
              title="Створити новий комплекс"
            >
              <Plus className="h-3 w-3" />
              <span>Додати базу</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsLocationSelectOpen(true)}
            className="w-full text-left p-2.5 rounded-xl bg-[#2D2A26] hover:bg-[#383430] border border-white/10 hover:border-[#C09A18] transition-all flex items-center justify-between group cursor-pointer shadow-xs"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="h-8 w-8 rounded-lg bg-[#1A1A1E] border border-white/10 flex items-center justify-center shrink-0 text-[#C09A18]">
                <Building2 className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate group-hover:text-[#C09A18] transition-colors">
                  {location?.name || 'Оберіть комплекс'}
                </div>
                <div className="text-[10px] text-stone-400 truncate">
                  {location?.city || 'Пошук локацій...'}
                  {isSuperAdmin && location?.owner?.name ? ` • [${location.owner.name}]` : ''}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 text-stone-400 group-hover:text-[#C09A18] shrink-0">
              <Search className="h-3.5 w-3.5" />
            </div>
          </button>
        </div>

        {/* Navigation Tabs */}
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
                <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#C09A18]' : 'text-stone-400'}`} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Pinned Bottom Footer Section */}
        <div className="shrink-0 mt-auto">
          {/* Footer actions */}
          <div className="p-4 border-t border-white/10 space-y-2 bg-[#141417]">
            {isSuperAdmin && (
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
                {user?.name || (isSuperAdmin ? 'Супер-Адміністратор' : 'Власник комплексу')}
              </p>
              <p className="text-[11px] text-stone-400 truncate">
                {user?.email || 'admin@glampick.ua'}
              </p>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Link
                href={locationId ? `/locations/${locationId}` : '/'}
                target="_blank"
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
          {children}
        </div>
      </main>

      {/* Searchable Complex Selection Modal */}
      <LocationSearchModal
        isOpen={isLocationSelectOpen}
        onOpenChange={setIsLocationSelectOpen}
        locations={locations}
        activeLocationId={locationId}
        onSelectLocation={(newId) => setActiveLocationId(newId)}
        onOpenCreateNew={() => setIsCreateLocationOpen(true)}
        isSuperAdmin={isSuperAdmin}
      />

      {/* Create Location Modal */}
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
