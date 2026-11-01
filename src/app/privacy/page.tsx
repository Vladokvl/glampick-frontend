import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Політика конфіденційності | GlamPick',
  description: 'Політика обробки та захисту персональних даних користувачів платформи GlamPick',
};

export default function PrivacyPage() {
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
              <ShieldCheck className="h-3.5 w-3.5 text-[#C09A18]" />
              Захист даних
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Політика конфіденційності
            </h1>
            <p className="text-xs text-stone-500 mt-2">
              Редакція від 1 листопада 2026 року • Відповідно до Закону України «Про захист персональних даних» та стандартів GDPR
            </p>
          </div>

          <div className="prose prose-stone max-w-none text-sm leading-relaxed space-y-6 text-[#1A1A1E]/80">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#1A1A1E]">1. Яку інформацію ми збираємо</h2>
              <p>
                Сервіс <strong>GlamPick</strong> збирає та обробляє лише ті персональні дані, які є необхідними для оформлення бронювання та належного надання послуг відпочинку:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Прізвище та ім’я гостя або уповноваженої особи;</li>
                <li>Номер контактного мобільного телефону;</li>
                <li>Адреса електронної пошти (для доставки квитка та повідомлень про статус замовлення);</li>
                <li>Технічні метадані сесії (IP-адреса, файли cookies, тип браузера) для забезпечення безпеки та запобігання шахрайству.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#1A1A1E]">2. Мета використання даних</h2>
              <p>Зібрані дані використовуються виключно для:</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Формування та фіксації бронювання в календарі обраного комплексу;</li>
                <li>Надсилання електронного квитка, квитанції про оплату та нагадувань щодо заїзду;</li>
                <li>Зв'язку адміністрації комплексу з гостем для уточнення деталей заїзду або надання трансферу;</li>
                <li>Виконання вимог законодавства України щодо обліку та фінансової звітності.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#1A1A1E]">3. Безпека платежів та відсутність доступу до карток</h2>
              <p>
                GlamPick не зберігає, не обробляє та не передає реквізити банківських платіжних карток (номери карток, терміни дії, CVV/CVC-коди). Всі онлайн-платежі здійснюються безпосередньо через захищені сторінки ліцензованого українського банку-еквайра (Monobank / АТ «Універсал Банк»), захищені протоколами шифрування TLS/SSL та стандартом безпеки PCI DSS Level 1.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#1A1A1E]">4. Передача даних третім особам</h2>
              <p>
                Ми не продаємо і не передаємо персональні дані комерційним рекламним мережам або стороннім організаціям. Персональні дані замовника передаються виключно адміністрації конкретного комплексу відпочинку, в якому здійснено бронювання, для забезпечення виконання замовлення.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#1A1A1E]">5. Права суб’єкта персональних даних</h2>
              <p>
                Кожен Користувач має право отримати інформацію про збережені персональні дані, вимагати їх виправлення або видалення, а також відкликати згоду на обробку, надіславши запит на контактний email служби підтримки.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
