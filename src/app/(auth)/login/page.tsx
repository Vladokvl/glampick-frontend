'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  KeyRound,
  Mail,
  Lock,
  ArrowRight,
  ShieldAlert,
  Tent,
  AlertCircle,
} from 'lucide-react';
import { authApi } from '@/lib/api/auth';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface TestAccount {
  role: 'SUPER_ADMIN' | 'HOST' | 'GUEST';
  title: string;
  email: string;
  pass: string;
  desc: string;
  badge: string;
  color: string;
}

const TEST_ACCOUNTS: TestAccount[] = [
  {
    role: 'HOST',
    title: 'Власник комплексу SHALASH',
    email: 'host@glampick.ua',
    pass: 'Password123!',
    desc: 'Керування Будинками №1 (A-Frame) та №2, чанами, джакузі та замовленнями SHALASH',
    badge: 'SHALASH HOST',
    color: 'border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-950',
  },
  {
    role: 'SUPER_ADMIN',
    title: 'Супер Адміністратор',
    email: 'admin@glampick.com',
    pass: 'AdminSuperPassword123!',
    desc: 'Повний контроль платформи GlamPick, хостів, локацій та фінансів',
    badge: 'SUPER_ADMIN',
    color: 'border-purple-200 bg-purple-50/50 hover:bg-purple-50 text-purple-950',
  },
  {
    role: 'GUEST',
    title: 'Тестовий гість',
    email: 'guest@glampick.ua',
    pass: 'GuestPassword123!',
    desc: 'Перегляд каталогу та бронювання будиночків і чанів у SHALASH',
    badge: 'GUEST',
    color: 'border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-900',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();

  const [email, setEmail] = useState('host@glampick.ua');
  const [password, setPassword] = useState('Password123!');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const executeLogin = async (targetEmail: string, targetPass: string) => {
    setIsLoading(true);
    setError('');

    try {
      const res = await authApi.login({ email: targetEmail, password: targetPass });
      setAuth(res);

      if (res.user.role === 'SUPER_ADMIN') {
        router.push('/admin');
      } else if (res.user.role === 'HOST') {
        router.push('/dashboard');
      } else {
        router.push('/');
      }
    } catch (err: any) {
      let msg = 'Помилка авторизації. Перевірте введений email та пароль.';
      if (err?.response?.status === 429) {
        msg = 'Забагато спроб входу (захист від спаму). Будь ласка, зачекайте 30 секунд.';
      } else if (err?.response?.status === 401) {
        msg = 'Невірний email або пароль. Переконайтеся, що дані введено правильно.';
      } else if (err?.response?.data?.message) {
        msg = Array.isArray(err.response.data.message)
          ? err.response.data.message.join(', ')
          : err.response.data.message;
      } else if (!err.response) {
        msg = 'Немає зв’язку з сервером. Перевірте, чи запущено бекенд GlamPick на порту 5000.';
      }
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeLogin(email, password);
  };

  const fillCredentials = (acc: TestAccount) => {
    setEmail(acc.email);
    setPassword(acc.pass);
    setError('');
  };

  const handleQuickLogin = (acc: TestAccount) => {
    setEmail(acc.email);
    setPassword(acc.pass);
    executeLogin(acc.email, acc.pass);
  };

  const handleDemoOfflineLogin = (accEmail: string) => {
    const isSuperAdmin = accEmail.includes('admin');
    const isHost = accEmail.includes('host');
    const role = isSuperAdmin ? 'SUPER_ADMIN' : isHost ? 'HOST' : 'GUEST';

    setAuth({
      accessToken: 'demo-jwt-token',
      refreshToken: 'demo-refresh-token',
      user: {
        id: isSuperAdmin ? 'usr-admin' : isHost ? 'usr-host-1' : 'usr-guest-1',
        email: accEmail,
        name: isSuperAdmin ? 'Головний Адміністратор' : isHost ? 'Тарас Грицак (Хост)' : 'Іван Гість',
        role,
        subscriptionTier: isSuperAdmin ? 'EXTENDED' : isHost ? 'STANDARD' : 'FREE',
        subscriptionExpiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString(),
      },
    });

    if (isSuperAdmin) {
      router.push('/admin');
    } else if (isHost) {
      router.push('/dashboard');
    } else {
      router.push('/');
    }
  };

  return (
    <div className="flex min-h-[85vh] items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl space-y-6">
        <Card className="border border-stone-200 shadow-xl">
          <CardHeader className="text-center pb-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-800 text-white mb-2 shadow-md">
              <Tent className="h-6 w-6" />
            </div>
            <CardTitle className="text-2xl font-bold text-stone-900">Вхід до системи GlamPick</CardTitle>
            <CardDescription className="text-stone-500">
              Введіть ваші облікові дані або оберіть тестовий акаунт для входу в один клік
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800 flex items-start gap-2.5">
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                <div className="space-y-2 flex-1">
                  <p className="font-medium">{error}</p>
                  <button
                    type="button"
                    onClick={() => handleDemoOfflineLogin(email)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 underline hover:text-red-900 cursor-pointer"
                  >
                    <ArrowRight className="h-3 w-3" />
                    Увійти в демо-режимі (офлайн)
                  </button>
                </div>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                  <Input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                  Пароль
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                  <Input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 font-mono"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                size="lg"
                className="w-full justify-center gap-2 font-bold cursor-pointer"
              >
                <span>{isLoading ? 'Авторизація...' : 'Увійти'}</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="mt-4 pt-4 border-t border-stone-100 text-center text-xs text-stone-500">
              <span>Ще не зареєстрували свій комплекс? </span>
              <Link href="/register" className="font-semibold text-emerald-800 hover:underline">
                Підключити глемпінг
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Test Accounts Quick-Fill Section */}
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
              <KeyRound className="h-3.5 w-3.5 text-amber-600" />
              Тестові акаунти платформи (вхід в 1 клік)
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            {TEST_ACCOUNTS.map((acc) => (
              <div
                key={acc.role}
                className={`flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl border transition-all gap-3 ${acc.color}`}
              >
                <div className="space-y-0.5 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs">{acc.title}</span>
                    <Badge variant="secondary" className="text-[10px] py-0 px-1.5 font-bold">
                      {acc.badge}
                    </Badge>
                  </div>
                  <div className="font-mono text-[11px] text-stone-600">
                    {acc.email} • {acc.pass}
                  </div>
                  <p className="text-[10px] text-stone-500">{acc.desc}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => fillCredentials(acc)}
                    className="text-xs font-medium text-stone-600 bg-white hover:bg-stone-50 px-2.5 py-1.5 rounded-lg border border-stone-200 shadow-2xs transition-colors cursor-pointer"
                  >
                    Заповнити
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    disabled={isLoading}
                    onClick={() => handleQuickLogin(acc)}
                    className="text-xs font-bold bg-emerald-800 hover:bg-emerald-900 text-white px-3 py-1.5 rounded-lg shadow-2xs cursor-pointer"
                  >
                    Увійти
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
