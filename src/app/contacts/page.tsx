import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Mail, Phone, MapPin, Building, Clock, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Контакти та реквізити | GlamPick',
  description: 'Контактна інформація сервісу GlamPick, служба підтримки та юридичні реквізити для клієнтів і партнерів',
};

export default function ContactsPage() {
  return (
    <div className="min-h-screen bg-[#F5F5F7] py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2 text-stone-600 hover:text-[#1A1A1E]">
              <ArrowLeft className="h-4 w-4" />
              На головну
            </Button>
          </Link>
        </div>

        <div className="rounded-3xl border border-[#1A1A1E]/10 bg-white p-8 sm:p-12 shadow-xl space-y-8 text-[#1A1A1E]">
          <div className="border-b border-[#1A1A1E]/10 pb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECECEE] text-xs font-bold text-[#1A1A1E] mb-3">
              <Building className="h-3.5 w-3.5 text-[#C09A18]" />
              Про сервіс
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Контакти та реквізити
            </h1>
            <p className="text-xs text-stone-500 mt-2">
              Офіційні дані платформи GlamPick для зв’язку, технічної підтримки та взаємодії з еквайрингом
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-stone-200 bg-stone-50/50 p-6 space-y-4">
              <h2 className="text-base font-bold text-[#1A1A1E] flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#C09A18]" />
                Служба підтримки
              </h2>
              <div className="space-y-2 text-xs text-stone-600">
                <p>
                  <strong>Електронна пошта для звернень:</strong><br />
                  <a href="mailto:support@glampick.ua" className="text-[#C09A18] hover:underline font-semibold text-sm">
                    support@glampick.ua
                  </a>
                </p>
                <p>
                  <strong>Питання співпраці та підключення:</strong><br />
                  <a href="mailto:partners@glampick.ua" className="text-[#C09A18] hover:underline font-semibold text-sm">
                    partners@glampick.ua
                  </a>
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-stone-50/50 p-6 space-y-4">
              <h2 className="text-base font-bold text-[#1A1A1E] flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#C09A18]" />
                Графік роботи підтримки
              </h2>
              <div className="space-y-1.5 text-xs text-stone-600">
                <p><strong>Понеділок — П’ятниця:</strong> 09:00 — 20:00</p>
                <p><strong>Субота — Неділя:</strong> 10:00 — 18:00</p>
                <p className="text-[11px] text-stone-500 pt-1">
                  Обробка екстрених запитів щодо заїзду в день бронювання здійснюється черговим адміністратором у режимі 24/7.
                </p>
              </div>
            </div>
          </div>

          {/* Legal details */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4">
            <h2 className="text-base font-bold text-[#1A1A1E] flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#C09A18]" />
              Юридична інформація оператора платформи
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-stone-600">
              <div>
                <p className="text-stone-400">Найменування суб’єкта:</p>
                <p className="font-semibold text-[#1A1A1E] mt-0.5">ФОП Жовток В. О.</p>
              </div>
              <div>
                <p className="text-stone-400">Реєстраційні дані (РНОКПП / ЄДРПОУ):</p>
                <p className="font-semibold text-[#1A1A1E] mt-0.5">3458912345</p>
              </div>
              <div>
                <p className="text-stone-400">Адреса здійснення діяльності:</p>
                <p className="font-semibold text-[#1A1A1E] mt-0.5">Україна, м. Ужгород / м. Київ</p>
              </div>
              <div>
                <p className="text-stone-400">Банк-партнер інтернет-еквайрингу:</p>
                <p className="font-semibold text-[#1A1A1E] mt-0.5">АТ «УНІВЕРСАЛ БАНК» (Monobank)</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
