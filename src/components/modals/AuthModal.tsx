'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, User, Phone, ArrowRight, AlertCircle, X } from 'lucide-react';
import { toast } from 'sonner';
import { authApi } from '@/lib/api/auth';
import { useAuthStore } from '@/stores/authStore';
import { GlamPickLogo } from '@/components/brand/GlamPickLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SubscriptionTier } from '@/lib/types';

export type AuthModalMode = 'login' | 'register';

interface QuickAccount {
  label: string;
  email: string;
  pass: string;
}

const QUICK_ACCOUNTS: QuickAccount[] = [
  { label: 'Власник бази', email: 'host@glampick.ua', pass: 'Password123!' },
  { label: 'Адмін', email: 'admin@glampick.com', pass: 'AdminSuperPassword123!' },
  { label: 'Гість', email: 'guest@glampick.ua', pass: 'GuestPassword123!' },
];

interface AuthCardContentProps {
  initialMode?: AuthModalMode;
  initialTier?: SubscriptionTier;
  onSuccess?: () => void;
  onClose?: () => void;
}

export function AuthCardContent({
  initialMode = 'login',
  initialTier = 'STANDARD',
  onSuccess,
  onClose,
}: AuthCardContentProps) {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const [mode, setMode] = useState<AuthModalMode>(initialMode);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Поля входу
  const [loginEmail, setLoginEmail] = useState('host@glampick.ua');
  const [loginPassword, setLoginPassword] = useState('Password123!');

  // Поля реєстрації
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('+380');
  const [regPassword, setRegPassword] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setError('');
  }, [initialMode]);

  const executeLogin = async (targetEmail: string, targetPass: string) => {
    setIsLoading(true);
    setError('');
    try {
      const res = await authApi.login({ email: targetEmail, password: targetPass });
      setAuth(res);
      toast.success('Вітаємо в системі!');
      onSuccess?.();

      if (res.user.role === 'SUPER_ADMIN') {
        router.push('/admin');
      } else if (res.user.role === 'HOST') {
        router.push('/dashboard');
      } else {
        router.push('/');
      }
    } catch (err: any) {
      let msg = 'Невірний email або пароль.';
      if (err?.response?.status === 429) {
        msg = 'Забагато спроб. Зачекайте 30 секунд.';
      } else if (err?.response?.data?.message) {
        msg = Array.isArray(err.response.data.message)
          ? err.response.data.message[0]
          : err.response.data.message;
      } else if (!err.response) {
        msg = 'Немає зв’язку з сервером (порт 5000).';
      }
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeLogin(loginEmail, loginPassword);
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await authApi.register({
        name: regName,
        email: regEmail,
        phone: regPhone,
        password: regPassword,
      });
      setAuth(res);
      toast.success('Кабінет створено!');
      onSuccess?.();

      router.push('/dashboard');
    } catch (err: any) {
      const message =
        err?.response?.data?.message || err?.message || 'Помилка реєстрації. Перевірте дані.';
      setError(Array.isArray(message) ? message[0] : message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      data-lenis-prevent=""
      className="relative w-full max-w-[400px] max-h-[92vh] overflow-y-auto overscroll-contain rounded-2xl bg-[#FDFCFA] border border-[#161618]/12 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.35)] text-[#161618]"
    >
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрити"
          className="absolute right-4 top-4 p-1.5 rounded-xl text-[#161618]/50 hover:text-[#161618] hover:bg-[#161618]/5 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Шапка з логотипом */}
      <div className="flex flex-col items-center text-center mb-5">
        <GlamPickLogo variant="full" tone="basalt" size="md" />
        <p className="text-xs text-[#161618]/60 mt-1.5">
          {mode === 'login'
            ? 'Увійдіть до панелі управління вашою базою'
            : 'Створіть кабінет власника за 30 секунд'}
        </p>
      </div>

      {/* Перемикач Вхід / Реєстрація */}
      <div className="grid grid-cols-2 p-1 rounded-xl bg-[#EFECE4] mb-5 text-xs font-bold">
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setError('');
          }}
          className={`py-2 rounded-lg transition-all cursor-pointer ${
            mode === 'login'
              ? 'bg-[#161618] text-white shadow-xs'
              : 'text-[#161618]/65 hover:text-[#161618]'
          }`}
        >
          Вхід
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setError('');
          }}
          className={`py-2 rounded-lg transition-all cursor-pointer ${
            mode === 'register'
              ? 'bg-[#161618] text-white shadow-xs'
              : 'text-[#161618]/65 hover:text-[#161618]'
          }`}
        >
          Реєстрація
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs text-red-800 flex items-start gap-2">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {mode === 'login' ? (
        <div className="space-y-4">
          <form onSubmit={handleLoginSubmit} className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#161618]/65 mb-1">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#161618]/40" />
                <Input
                  type="email"
                  required
                  placeholder="name@domain.ua"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  className="pl-9 h-10 text-sm bg-white border-[#161618]/15"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#161618]/65">
                  Пароль
                </label>
                <Link
                  href="/forgot-password"
                  onClick={() => onClose?.()}
                  className="text-[11px] text-[#8C6D0F] hover:underline font-semibold"
                >
                  Забули пароль?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#161618]/40" />
                <Input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="pl-9 h-10 text-sm font-mono bg-white border-[#161618]/15"
                />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-10 rounded-xl bg-[#161618] hover:bg-[#27272B] text-white font-bold text-xs uppercase tracking-wider justify-center gap-2 cursor-pointer mt-1"
            >
              <span>{isLoading ? 'Вхід...' : 'Увійти в кабінет'}</span>
              <ArrowRight className="h-3.5 w-3.5 text-[#F2D17B]" />
            </Button>
          </form>

          {/* Компактні демо-кнопки в 1 рядок */}
          <div className="pt-3 border-t border-[#161618]/10 space-y-2">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#161618]/50 text-center">
              Швидкий демо-вхід в 1 клік:
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {QUICK_ACCOUNTS.map((acc) => (
                <button
                  key={acc.label}
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setLoginEmail(acc.email);
                    setLoginPassword(acc.pass);
                    executeLogin(acc.email, acc.pass);
                  }}
                  className="py-1.5 px-2 rounded-lg bg-[#F3EFE6] hover:bg-[#161618] text-[#161618] hover:text-[#F2D17B] border border-[#161618]/10 text-[11px] font-bold transition-colors cursor-pointer truncate"
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleRegisterSubmit} className="space-y-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#161618]/65 mb-1">
              Ваше ім’я або назва бази
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#161618]/40" />
              <Input
                type="text"
                required
                placeholder="Смерековий Спокій"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                className="pl-9 h-10 text-sm bg-white border-[#161618]/15"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#161618]/65 mb-1">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#161618]/40" />
                <Input
                  type="email"
                  required
                  placeholder="host@baza.ua"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="pl-9 h-10 text-sm bg-white border-[#161618]/15"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[#161618]/65 mb-1">
                Телефон
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#161618]/40" />
                <Input
                  type="tel"
                  required
                  placeholder="+380501234567"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="pl-9 h-10 text-sm bg-white border-[#161618]/15"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#161618]/65 mb-1">
              Пароль
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#161618]/40" />
              <Input
                type="password"
                required
                placeholder="Мінімум 8 символів"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                className="pl-9 h-10 text-sm font-mono bg-white border-[#161618]/15"
              />
            </div>
          </div>

          <label className="flex items-start gap-2 pt-0.5 text-[11px] text-[#161618]/65 cursor-pointer leading-snug">
            <input
              type="checkbox"
              required
              defaultChecked
              className="mt-0.5 rounded border-[#161618]/25 text-[#161618] focus:ring-[#C09A18] cursor-pointer"
            />
            <span>
              Погоджуюся з{' '}
              <Link href="/terms" target="_blank" className="underline text-[#161618]">
                Офертою
              </Link>{' '}
              та{' '}
              <Link href="/privacy" target="_blank" className="underline text-[#161618]">
                Політикою конфіденційності
              </Link>
            </span>
          </label>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-10 rounded-xl bg-[#C09A18] hover:bg-[#D4AD24] text-[#161618] font-extrabold text-xs uppercase tracking-wider justify-center gap-2 cursor-pointer mt-1"
          >
            <span>{isLoading ? 'Створення...' : 'Створити кабінет безкоштовно'}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </form>
      )}
    </div>
  );
}

export function AuthModal() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<AuthModalMode>('login');
  const [tier, setTier] = useState<SubscriptionTier>('STANDARD');

  const closeModal = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Закриваємо модалку при зміні маршруту або відкриваємо, якщо в URL передано ?auth=login|register
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const authParam = params.get('auth');
      if (authParam === 'login' || authParam === 'register') {
        setMode(authParam);
        const tierParam = (params.get('tier') as SubscriptionTier) || 'STANDARD';
        setTier(tierParam);
        setIsOpen(true);
        params.delete('auth');
        params.delete('tier');
        params.delete('redirect');
        const nextQuery = params.toString();
        const cleanUrl = nextQuery ? `${window.location.pathname}?${nextQuery}` : window.location.pathname;
        window.history.replaceState({}, '', cleanUrl);
        return;
      }
    }
    setIsOpen(false);
  }, [pathname]);

  // Перехоплюємо кліки по будь-яких посиланнях /login та /register на сторінці
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (!href) return;

      if (href === '/login' || href.startsWith('/login?')) {
        e.preventDefault();
        setMode('login');
        setIsOpen(true);
      } else if (href === '/register' || href.startsWith('/register?')) {
        e.preventDefault();
        const url = new URL(href, window.location.origin);
        const tierParam = (url.searchParams.get('tier') as SubscriptionTier) || 'STANDARD';
        setTier(tierParam);
        setMode('register');
        setIsOpen(true);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('click', handleDocumentClick, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('click', handleDocumentClick, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div
      data-lenis-prevent=""
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[#0D0D10]/75 backdrop-blur-md animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <AuthCardContent
        initialMode={mode}
        initialTier={tier}
        onSuccess={closeModal}
        onClose={closeModal}
      />
    </div>
  );
}
