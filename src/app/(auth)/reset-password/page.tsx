'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Lock, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { authApi } from '@/lib/api/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');

  if (!token) {
    return (
      <div className="text-center space-y-4 py-4">
        <div className="h-12 w-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-[#1A1A1E]">
          Недійсне посилання
        </h3>
        <p className="text-xs text-stone-600 max-w-sm mx-auto">
          Посилання для зміни пароля не містить необхідного токена або пошкоджене.
        </p>
        <div className="pt-4">
          <Link href="/forgot-password">
            <Button variant="outline" className="w-full border-[#1A1A1E]/15">
              Запросити нове посилання
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password.length < 6) {
      setError('Пароль повинен містити щонайменше 6 символів');
      return;
    }

    if (password !== confirmPassword) {
      setError('Паролі не співпадають');
      return;
    }

    setIsLoading(true);

    try {
      await authApi.resetPassword(token, password);
      setIsSuccess(true);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'Не вдалося змінити пароль. Можливо, термін дії посилання минув.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="text-center space-y-4 py-4">
        <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h3 className="text-lg font-bold text-[#1A1A1E]">
          Пароль успішно змінено!
        </h3>
        <p className="text-xs text-stone-600 max-w-sm mx-auto">
          Тепер ви можете увійти до системи зі своїм новим паролем.
        </p>
        <div className="pt-4">
          <Button
            variant="ochre"
            onClick={() => router.push('/?auth=login')}
            className="w-full font-bold h-11"
          >
            Увійти до акаунту
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
          {error}
        </div>
      )}

      <div>
        <label className="block text-xs font-semibold text-stone-700 mb-1.5">
          Новий пароль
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
        <p className="text-[11px] text-stone-500 mt-1">Мінімум 6 символів</p>
      </div>

      <div>
        <label className="block text-xs font-semibold text-stone-700 mb-1.5">
          Підтвердження нового пароля
        </label>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
          <Input
            type="password"
            required
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="pl-10 font-mono"
          />
        </div>
      </div>

      <Button
        type="submit"
        disabled={isLoading}
        variant="ochre"
        className="w-full justify-center gap-2 font-bold h-11 cursor-pointer"
      >
        <span>{isLoading ? 'Збереження...' : 'Зберегти новий пароль'}</span>
        <ArrowRight className="h-4 w-4" />
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="text-center mb-6">
          <Link
            href="/"
            className="text-3xl font-extrabold tracking-tight text-[#1A1A1E]"
          >
            Glam<span className="text-[#C09A18]">Pick</span>
          </Link>
          <h2 className="mt-4 text-2xl font-bold tracking-tight text-[#1A1A1E]">
            Встановлення нового пароля
          </h2>
          <p className="mt-1 text-xs text-stone-600">
            Введіть новий надійний пароль для вашого кабінету
          </p>
        </div>

        <Card className="rounded-3xl border border-[#1A1A1E]/10 bg-white shadow-xl overflow-hidden">
          <CardContent className="p-6 sm:p-8">
            <Suspense fallback={<div className="py-8 text-center text-xs text-stone-500">Завантаження...</div>}>
              <ResetPasswordForm />
            </Suspense>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
