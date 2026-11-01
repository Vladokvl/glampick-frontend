'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Tent, Mail, Lock, User, Phone, ArrowRight } from 'lucide-react';
import { authApi } from '@/lib/api/auth';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { SubscriptionTier } from '@/lib/types';

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTier = (searchParams.get('tier') as SubscriptionTier) || 'STANDARD';

  const { setAuth } = useAuthStore();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+380');
  const [password, setPassword] = useState('');
  const [selectedTier, setSelectedTier] = useState<SubscriptionTier>(initialTier);
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await authApi.register({
        name,
        email,
        phone,
        password,
      });
      setAuth(res);
      toast.success('Акаунт успішно зареєстровано!');
      if (selectedTier && selectedTier !== 'FREE') {
        router.push(`/dashboard/billing?tier=${selectedTier}`);
      } else {
        router.push('/dashboard/location');
      }
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        'Помилка реєстрації. Перевірте введені дані.';
      toast.error(Array.isArray(message) ? message[0] : message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4 py-12">
      <Card className="w-full max-w-lg border border-stone-200 shadow-xl">
        <CardHeader className="text-center pb-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-800 text-white mb-2 shadow-md">
            <Tent className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-bold text-stone-900">Реєстрація комплексу</CardTitle>
          <CardDescription className="text-stone-500">
            Створіть акаунт хоста та підключіть котеджі й гарячі чани
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Ваше ім’я або назва комплексу *
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                <Input
                  type="text"
                  required
                  placeholder="Орест Карпатський"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Email для входу *
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                  <Input
                    type="email"
                    required
                    placeholder="host@domain.ua"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Контактний телефон *
                </label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                  <Input
                    type="tel"
                    required
                    placeholder="+380501234567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">
                Пароль *
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                <Input
                  type="password"
                  required
                  placeholder="Мінімум 8 символів"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {/* Initial Plan selection */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-2">
                Обраний тарифний план:
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['FREE', 'STANDARD', 'EXTENDED'] as SubscriptionTier[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedTier(t)}
                    className={`p-2.5 rounded-xl border text-center text-xs font-bold transition-all cursor-pointer ${
                      selectedTier === t
                        ? 'border-emerald-800 bg-emerald-50 text-emerald-950 ring-2 ring-emerald-700/20'
                        : 'border-stone-200 hover:bg-stone-50 text-stone-700'
                    }`}
                  >
                    <div>{t === 'FREE' ? 'FREE' : t === 'STANDARD' ? 'STANDARD' : 'EXTENDED'}</div>
                    <span className="text-[10px] font-normal text-stone-500">
                      {t === 'FREE' ? '0 ₴' : t === 'STANDARD' ? '800 ₴/м' : '2000 ₴/м'}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-start gap-2 pt-1 text-xs text-stone-600">
              <input
                type="checkbox"
                id="regConsent"
                required
                className="mt-0.5 rounded border-stone-300 text-[#C09A18] focus:ring-[#C09A18] cursor-pointer"
              />
              <label htmlFor="regConsent" className="cursor-pointer leading-tight">
                Я погоджуюся з{' '}
                <Link href="/terms" target="_blank" className="font-semibold text-emerald-800 underline">
                  Публічною офертою
                </Link>{' '}
                та{' '}
                <Link href="/privacy" target="_blank" className="font-semibold text-emerald-800 underline">
                  Політикою конфіденційності
                </Link>
              </label>
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              size="lg"
              className="w-full justify-center gap-2 font-bold mt-2"
            >
              <span>{isLoading ? 'Створення акаунту...' : 'Зареєструватися'}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t border-stone-100 text-center text-xs text-stone-500">
            <span>Вже зареєстровані? </span>
            <Link href="/login" className="font-semibold text-emerald-800 hover:underline">
              Увійти
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex h-screen items-center justify-center">Завантаження...</div>}>
      <RegisterForm />
    </Suspense>
  );
}
