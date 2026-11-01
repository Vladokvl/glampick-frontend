'use client';

import React from 'react';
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
} from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { Badge } from '@/components/ui/badge';

export default function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const navItems = [
    { href: '/admin', label: 'Огляд платформи', icon: LayoutDashboard },
    { href: '/admin/users', label: 'Користувачі та Хости', icon: Users },
    { href: '/admin/locations', label: 'Всі комплекси', icon: Building2 },
    { href: '/admin/subscriptions', label: 'Підписки та Білінг', icon: Receipt },
  ];

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <Link href="/admin" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-white tracking-tight">GlamPick Admin</span>
              <p className="text-[10px] text-indigo-400 font-semibold">SUPER_ADMIN PORTAL</p>
            </div>
          </Link>
        </div>

        <div className="p-4 mx-3 my-4 rounded-xl bg-slate-800/80 border border-slate-700">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-400">Рівень доступу:</span>
            <Badge variant="secondary" className="bg-indigo-500/20 text-indigo-300 font-bold border border-indigo-500/30">
              SUPER_ADMIN
            </Badge>
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5 truncate">
            {user?.email || 'admin@glampick.com'}
          </p>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link
            href="/dashboard"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <span>Кабінет хоста</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <Link
            href="/"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <span>На головну сайту</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-red-950/30 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Вийти</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Area */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
