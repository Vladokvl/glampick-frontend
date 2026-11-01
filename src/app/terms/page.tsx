import React from 'react';
import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const metadata = {
  title: 'Публічна оферта | GlamPick',
  description: 'Договір публічної оферти про надання послуг бронювання та використання платформи GlamPick',
};

export default function TermsPage() {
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
              <FileText className="h-3.5 w-3.5 text-[#C09A18]" />
              Юридична інформація
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Публічна оферта (Договір про надання послуг)
            </h1>
            <p className="text-xs text-stone-500 mt-2">
              Редакція від 1 листопада 2026 року • Чинна безстроково до оновлення
            </p>
          </div>

          <div className="prose prose-stone max-w-none text-sm leading-relaxed space-y-6 text-[#1A1A1E]/80">
            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#1A1A1E]">1. Загальні положення</h2>
              <p>
                Цей документ є офіційною пропозицією (публічною офертою) сервісу <strong>GlamPick</strong> (надалі — «Виконавець» або «Платформа») укласти Договір про надання інформаційно-технологічних послуг з онлайн-бронювання та організації відпочинку на визначених нижче умовах з будь-якою дієздатною фізичною або юридичною особою (надалі — «Користувач» або «Гість»).
              </p>
              <p>
                Відповідно до ст. 633, 641 Цивільного кодексу України, у разі прийняття викладених в Оферті умов і вчинення дій з бронювання, особа стає стороною даного Договору. Моментом повного та беззастережного прийняття умов є оформлення замовлення або оплата завдатку через веб-інтерфейс Платформи.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#1A1A1E]">2. Предмет договору</h2>
              <p>
                Платформа надає Користувачам технічну можливість пошуку, вибору, бронювання та внесення завдатку за послуги тимчасового проживання у котеджах, глемпінгах, куполах, а також за додаткові рекреаційні послуги (карпатські чани, джакузі, лазні тощо), розміщені авторизованими Власниками локацій (Хостами).
              </p>
              <p>
                Безпосереднє надання послуг з розміщення та обслуговування на території комплексу здійснюється суб’єктом господарювання (Хостом), дані якого вказані в електронному квитку замовлення.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#1A1A1E]">3. Порядок бронювання та оплати</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>Бронювання здійснюється самостійно Користувачем на сайті Платформи із зазначенням достовірних контактних даних (ім’я, телефон, email).</li>
                <li>Після вибору дат та послуг замовлення блокується на 15 хвилин для завершення внесення завдатку або онлайн-оплати (за наявності вимоги передоплати).</li>
                <li>Розрахунки здійснюються у національній валюті України (гривня) за допомогою платіжних систем, інтернет-еквайрингу (Monobank / Visa / MasterCard) або на місці заїзду згідно з налаштуваннями конкретної локації.</li>
                <li>Усі дані платіжних карток обробляються захищеними платіжними шлюзами, сертифікованими за стандартом PCI-DSS; Платформа не зберігає CVV/CVC та реквізити банківських карток.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#1A1A1E]">4. Права та обов'язки сторін</h2>
              <p>
                <strong>Користувач зобов'язується:</strong> надати достовірні контактні дані, дотримуватися правил внутрішнього розпорядку локації під час перебування, своєчасно прибути на локацію або завчасно попередити про затримку/скасування.
              </p>
              <p>
                <strong>Виконавець зобов'язується:</strong> надати доступ до функціоналу бронювання, передати деталі замовлення Хосту, забезпечити формування та доставку електронного квитка на вказану електронну пошту Користувача.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#1A1A1E]">5. Скасування та повернення коштів</h2>
              <p>
                Умови скасування бронювань і повернення передоплати визначаються Політикою скасування обраного комплексу та описані у відповідному розділі «<Link href="/refund" className="text-[#C09A18] font-semibold hover:underline">Правила скасування та повернення коштів</Link>».
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-lg font-bold text-[#1A1A1E]">6. Контактна інформація</h2>
              <p>
                З усіх питань щодо роботи сервісу ви можете звертатися за контактними даними, вказаними на сторінці «<Link href="/contacts" className="text-[#C09A18] font-semibold hover:underline">Контакти та реквізити</Link>».
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
