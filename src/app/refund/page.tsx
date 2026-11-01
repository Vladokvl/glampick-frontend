import React from 'react';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, Clock, CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Правила повернення коштів та скасування | GlamPick',
  description: 'Політика скасування бронювань та порядок повернення коштів на картки клієнтів',
};

export default function RefundPolicyPage() {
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
              <RefreshCw className="h-3.5 w-3.5 text-[#C09A18]" />
              Фінансова безпека
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Правила скасування бронювань та повернення коштів
            </h1>
            <p className="text-xs text-stone-500 mt-2">
              Редакція від 1 листопада 2026 року • Стандарти платіжних систем Visa, Mastercard та НБУ
            </p>
          </div>

          <div className="prose prose-stone max-w-none text-sm leading-relaxed space-y-6 text-[#1A1A1E]/80">
            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#1A1A1E]">1. Порядок самостійного скасування замовлення</h2>
              <p>
                Гість має право в будь-який час скасувати створене бронювання через свій персональний електронний квиток гостя за посиланням, наданим під час оформлення та надісланим на електронну пошту.
              </p>
              <div className="rounded-2xl bg-[#ECECEE]/50 border border-[#1A1A1E]/10 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-[#1A1A1E]">
                  <Clock className="h-4 w-4 text-[#C09A18]" />
                  Терміни безкоштовного скасування:
                </div>
                <p className="text-xs text-[#1A1A1E]/70">
                  Кожен комплекс самостійно встановлює період безкоштовного скасування (за замовчуванням — не пізніше ніж за 24–48 годин до планового часу заїзду). Точні умови відображаються у вікні чекауту перед оплатою та на електронному квитку.
                </p>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#1A1A1E]">2. Умови повернення завдатку</h2>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Скасування завчасно (у межах періоду безкоштовного скасування):</strong> повертається 100% внесеної суми завдатку або передоплати.
                </li>
                <li>
                  <strong>Скасування після спливу періоду безкоштовного скасування:</strong> можливість та обсяг повернення розглядається адміністрацією комплексу в індивідуальному порядку (через систему запитів на повернення) або завдаток утримується як компенсація за простий заброньованого житла.
                </li>
                <li>
                  <strong>Скасування з ініціативи комплексу (форс-мажор, технічні причини):</strong> сплачені кошти повертаються гостю в повному обсязі негайно.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#1A1A1E]">3. Процедура та строки повернення коштів</h2>
              <p>
                Повернення коштів здійснюється у безготівковій формі на ту саму банківську картку, з якої було здійснено оплату, через платіжний шлюз банку-еквайра.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-3.5 rounded-xl border border-stone-200 bg-white">
                  <span className="font-bold text-[#1A1A1E] block text-xs">Строк ініціації повернення:</span>
                  <span className="text-xs text-stone-600 mt-1 block">Протягом 24 годин з моменту схвалення запиту на скасування.</span>
                </div>
                <div className="p-3.5 rounded-xl border border-stone-200 bg-white">
                  <span className="font-bold text-[#1A1A1E] block text-xs">Зарахування банком:</span>
                  <span className="text-xs text-stone-600 mt-1 block">Від 1 до 5 банківських робочих днів (залежно від банку-емітента картки гостя).</span>
                </div>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-lg font-bold text-[#1A1A1E]">4. Як подати запит на повернення</h2>
              <p>
                Для подання запиту відкрийте сторінку вашого бронювання за посиланням з листа або скористайтеся розділом «Пошук бронювання» на сайті та натисніть «Скасувати бронювання». У разі виникнення додаткових запитань звертайтеся до нашої служби підтримки або безпосередньо за контактами комплексу.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
