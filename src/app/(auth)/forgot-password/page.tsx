'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, ArrowLeft, CheckCircle2, ArrowRight } from 'lucide-react';
import { authApi } from '@/lib/api/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsLoading(true);
    setError('');

    try {
      await authApi.forgotPassword(email.trim());
      setIsSubmitted(true);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'Не вдалося надіслати запит на скидання пароля. Спробуйте пізніше.'
      );
    } finally {
      setIsLoading(false);
    }
  };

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
            Відновлення пароля
          </h2>
          <p className="mt-1 text-xs text-stone-600">
            Введіть email вашого облікового запису, і ми надішлемо інструкцію зі скидання
          </p>
        </div>

        <Card className="rounded-3xl border border-[#1A1A1E]/10 bg-white shadow-xl overflow-hidden">
          <CardContent className="p-6 sm:p-8">
            {isSubmitted ? (
              <div className="text-center space-y-4 py-4">
                <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="text-lg font-bold text-[#1A1A1E]">
                  Перевірте вашу пошту
                </h3>
                <p className="text-xs text-stone-600 leading-relaxed max-w-sm mx-auto">
                  Якщо акаунт з адресою <strong className="text-[#1A1A1E]">{email}</strong> існує,
                  ми надіслали на неї посилання для створення нового пароля. Воно дійсне протягом 1 години.
                </p>
                <div className="pt-4">
                  <Link href="/login">
                    <Button variant="outline" className="w-full border-[#1A1A1E]/15">
                      Повернутися до входу
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    {error}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                    Email облікового запису
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                    <Input
                      type="email"
                      required
                      placeholder="host@glampick.ua"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  variant="ochre"
                  className="w-full justify-center gap-2 font-bold h-11 cursor-pointer"
                >
                  <span>{isLoading ? 'Надсилання...' : 'Надіслати посилання'}</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <div className="pt-2 text-center">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-[#1A1A1E]"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Повернутися до входу</span>
                  </Link>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
