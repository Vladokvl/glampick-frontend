import React from 'react';
import Link from 'next/link';
import { Home, Search, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F5F5F7] flex flex-col items-center justify-center px-4 py-16 text-center">
      <div className="max-w-md w-full space-y-6">
        <div className="inline-flex items-center justify-center h-20 w-20 rounded-3xl bg-[#1A1A1E] text-[#C09A18] text-3xl font-extrabold shadow-lg">
          404
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1A1E]">
            Сторінку не знайдено
          </h1>
          <p className="text-sm text-stone-600 leading-relaxed">
            Можливо, адресу введено з помилкою, локацію було переміщено або термін дії посилання вичерпано.
          </p>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link href="/" className="w-full sm:w-auto">
            <Button variant="ochre" className="w-full sm:w-auto gap-2 font-bold h-11 cursor-pointer">
              <Home className="h-4 w-4" />
              <span>На головну</span>
            </Button>
          </Link>
          <Link href="/my-booking" className="w-full sm:w-auto">
            <Button variant="outline" className="w-full sm:w-auto gap-2 border-[#1A1A1E]/15 h-11 cursor-pointer">
              <Search className="h-4 w-4 text-[#C09A18]" />
              <span>Знайти своє бронювання</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
