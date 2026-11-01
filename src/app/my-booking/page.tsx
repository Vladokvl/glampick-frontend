'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Search, Ticket, ArrowRight, Calendar, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';

export default function MyBookingPage() {
  const router = useRouter();
  const [tokenInput, setTokenInput] = useState('');
  const [savedTokens, setSavedTokens] = useState<string[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const tokens = JSON.parse(localStorage.getItem('glampick_saved_tokens') || '[]');
      setSavedTokens(tokens);
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (tokenInput.trim()) {
      router.push(`/booking/${tokenInput.trim()}`);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="text-center mb-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 mb-4">
          <Ticket className="h-7 w-7" />
        </div>
        <h1 className="text-3xl font-extrabold text-stone-900">Пошук вашого бронювання</h1>
        <p className="mt-2 text-sm text-stone-500">
          Введіть секретний токен або оберіть зі збережених на цьому пристрої квитків
        </p>
      </div>

      {/* Search Input Form */}
      <Card className="border border-stone-200 shadow-md mb-8">
        <CardContent className="p-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Секретний токен замовлення
              </label>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" />
                <Input
                  type="text"
                  placeholder="Введіть токен (наприклад, secret-uuid-token)..."
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  className="pl-10 h-12"
                />
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full justify-center gap-2">
              <span>Відкрити квиток</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Saved Tokens List */}
      {savedTokens.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-stone-500">
            Останні бронювання на цьому пристрої:
          </h2>

          <div className="space-y-2">
            {savedTokens.map((token, idx) => (
              <Link
                key={idx}
                href={`/booking/${token}`}
                className="flex items-center justify-between p-4 rounded-xl border border-stone-200 bg-white hover:border-emerald-700/50 hover:bg-emerald-50/30 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-stone-100 text-stone-600 group-hover:bg-emerald-100 group-hover:text-emerald-800 transition-colors">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="font-mono text-sm font-bold text-stone-900">{token}</span>
                    <p className="text-xs text-stone-500">Натисніть для перегляду деталей</p>
                  </div>
                </div>

                <ArrowRight className="h-4 w-4 text-stone-400 group-hover:text-emerald-800 transition-transform group-hover:translate-x-1" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
