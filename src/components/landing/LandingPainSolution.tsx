'use client';

import React from 'react';

interface ScenarioItem {
  number: string;
  tag: string;
  title: string;
  withoutSystem: string;
  withGlamPick: string;
  exampleRule: string;
}

const SCENARIOS: ScenarioItem[] = [
  {
    number: '01',
    tag: 'Нічні звернення та соцмережі',
    title: 'Гість відкриває вашу сторінку о 22:40 у п’ятницю: «А на вихідні у вас вільно?»',
    withoutSystem:
      'Поки адміністратор вранці прочитає Direct, звірить дати в блокноті чи Excel, порахує тариф вихідного дня і дочекається скріншоту оплати у Viber — компанія вже бронює сусідню базу, де вільні місця було видно одразу.',
    withGlamPick:
      'Посилання у вашому Instagram, TikTok чи на Google Картах веде на живу сторінку вашої бази. Гість сам бачить актуальні вільні дати, обирає будиночок і вносить завдаток на ваш ФОП за 60 секунд — навіть посеред ночі.',
    exampleRule: 'Перехід із соцмереж о 23:00 → вибір дат і послуг → оплата завдатку за 1 хвилину',
  },
  {
    number: '02',
    tag: 'Добове проживання + погодинний відпочинок',
    title: 'На території кілька будиночків, а лазня, купіль, альтанки чи прокат — спільні для всіх',
    withoutSystem:
      'У звичайних програмах для готелів неможливо зручно поєднати добове проживання з погодинним записом у СПА-зону чи на додаткові локації. Через це виникають плутанина в розкладі та прикрі накладки між різними компаніями.',
    withGlamPick:
      'Єдина система координат для всього комплексу. Щойно мешканці одного котеджу або гості, що приїхали на день, бронюють вечірній час із 19:00 до 21:00 — ці години автоматично закриваються для решти.',
    exampleRule: 'Котедж №1 бронює вечірній сеанс 19:00 → слот миттєво закритий для інших гостей',
  },
  {
    number: '03',
    tag: 'Технічні перерви на підготовку',
    title: 'Між двома компаніями локацію потрібно прибрати, провітрити або підготувати',
    withoutSystem:
      'Коли запис ведуть вручну, бронювання часто ставлять впритул: одне закінчується о 18:00, а наступне вже з 18:00. У результаті персонал не встигає навести лад чи розігріти парну, а нові гості чекають під дверима.',
    withGlamPick:
      'Ви один раз задаєте час на обслуговування після кожного виїзду або сеансу (наприклад, 60 хвилин). Система автоматично блокує цю паузу в календарі, щоб команда спокійно підготувала все для наступних гостей.',
    exampleRule: 'Сеанс 16:00–18:00 + авто-перерва 60 хв на підготовку → наступний запис з 19:00',
  },
  {
    number: '04',
    tag: 'Збільшення середнього чека бази',
    title: 'Сніданки, дрова для вогнища, мангальні набори та додатковий сервіс губляться в розмові',
    withoutSystem:
      'Прийнявши дзвінок по телефону в розпал робочого дня, адміністратор називає лише базову вартість проживання і забуває запропонувати супутні послуги, які приносять базі найвищий чистий прибуток.',
    withGlamPick:
      'Оформлюючи бронювання онлайн, гість бачить наочне меню ваших додаткових послуг із фото та цінами. Один дотик — і до замовлення вже додано сніданок на терасу, в’язку дров, прокат або пізній виїзд.',
    exampleRule: 'Проживання 3 500 ₴ + вечірній релакс 2 000 ₴ + сніданки та дрова 800 ₴ = 6 300 ₴',
  },
];

export function LandingPainSolution() {
  return (
    <section
      id="solution"
      className="py-24 sm:py-32 bg-[#F6F4EF] text-[#161618] border-b border-[#161618]/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Редакційна шапка секції */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pb-16 border-b border-[#161618]/12">
          <div className="lg:col-span-7 space-y-4">
            <div className="text-xs font-mono uppercase tracking-widest text-[#9A7810]">
              01 / Ви власник бази відпочинку? Чому варто скористатися нашою системою
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#161618] leading-[1.08]">
              Заміський відпочинок — це більше, ніж просто{' '}
              <span className="font-serif italic font-semibold text-[#8C6D0F]">
                здати будиночок на добу
              </span>
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base text-[#161618]/75 leading-relaxed">
              Незалежно від того, чи у вас затишна лісова садиба, база біля води, котеджне містечко чи сучасний глемпінг — щодня ви стикаєтеся з одними й тими самими операційними викликами. Ось як GlamPick вирішує їх без участі посередників.
            </p>
          </div>
        </div>

        {/* Сітка 4 реальних операційних історій */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
          {SCENARIOS.map((item) => (
            <article
              key={item.number}
              className="rounded-2xl bg-[#FDFCFA] border border-[#161618]/10 p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-[0_2px_12px_rgba(22,22,24,0.03)]"
            >
              <div className="space-y-5">
                {/* Верхній рядок з номером і рубрикою */}
                <div className="flex items-center justify-between border-b border-[#161618]/8 pb-3.5">
                  <span className="font-mono text-xs font-bold text-[#8C6D0F] uppercase tracking-wider">
                    Причина {item.number} • {item.tag}
                  </span>
                </div>

                {/* Заголовок історії */}
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#161618] leading-snug">
                  {item.title}
                </h3>

                {/* Порівняння: У блокноті vs У GlamPick */}
                <div className="grid grid-cols-1 gap-3.5 pt-1">
                  <div className="p-4 rounded-xl bg-[#F3EFE6] border border-[#161618]/8 space-y-1">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#161618]/55 font-semibold">
                      Як зазвичай буває без системи:
                    </div>
                    <p className="text-xs sm:text-sm text-[#161618]/80 leading-relaxed">
                      {item.withoutSystem}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#161618] text-stone-100 space-y-1.5">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-[#F2D17B] font-semibold">
                      Як це працює у вас із GlamPick:
                    </div>
                    <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
                      {item.withGlamPick}
                    </p>
                  </div>
                </div>
              </div>

              {/* Нижня формула-правило */}
              <div className="pt-3 border-t border-[#161618]/8 flex items-center justify-between text-[11px] sm:text-xs font-mono text-[#161618]/75">
                <span className="truncate">{item.exampleRule}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default LandingPainSolution;
