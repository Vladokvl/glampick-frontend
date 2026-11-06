'use client';

import React from 'react';

export function LandingFeaturesBento() {
  return (
    <section
      id="features"
      className="py-24 sm:py-32 bg-[#EFECE4] text-[#161618] border-b border-[#161618]/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Шапка секції */}
        <div className="max-w-3xl space-y-4 mb-16">
          <div className="text-xs font-mono uppercase tracking-widest text-[#8C6D0F]">
            02 / Інструменти для власника та адміністратора бази
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#161618] leading-[1.08]">
            Уся ваша база відпочинку —{' '}
            <span className="font-serif italic font-semibold text-[#8C6D0F]">
              в одній зрозумілій панелі управління
            </span>
          </h2>
          <p className="text-sm sm:text-base text-[#161618]/75 leading-relaxed">
            Більше не потрібно тримати в голові десятки переписок у месенджерах. Система сама рахує вартість проживання, контролює погодинний графік додаткових локацій і приймає передоплату.
          </p>
        </div>

        {/* Асиметрична сітка з реальними фрагментами інтерфейсу */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Блок 1 (7 колонок): Гібридна шахматка */}
          <div className="md:col-span-7 rounded-2xl bg-[#FDFCFA] border border-[#161618]/10 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#8C6D0F]">
                <span>Єдина шахматка бази</span>
                <span>Доба + Погодинно</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#161618]">
                Будиночки подобово та локації погодинно в одному календарі
              </h3>
              <p className="text-xs sm:text-sm text-[#161618]/75 leading-relaxed">
                Ви одразу бачите, хто заїжджає в котеджі чи номери, на котру годину заброньовано СПА-зону, лазню чи альтанку та коли заплановано технічну перерву. Телефонні дзвінки додаються в розклад за два кліки.
              </p>
            </div>

            {/* Міні-інтерфейс гібридної шахматки */}
            <div className="rounded-xl bg-[#161618] text-white p-4 space-y-2.5 text-xs font-mono">
              <div className="flex items-center justify-between text-[10px] text-stone-400 border-b border-white/10 pb-2">
                <span>ОБ’ЄКТ НА ТЕРИТОРІЇ</span>
                <span>П’ЯТНИЦЯ, 14 ЛИСТ.</span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                <span className="text-stone-200">Лісовий котедж «Сосна»</span>
                <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[11px]">
                  Заїзд 14:00 • Бондаренко (2 доби)
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5 border-b border-white/5">
                <span className="text-stone-200">Панорамний будиночок №2</span>
                <span className="px-2.5 py-0.5 rounded bg-white/10 text-stone-300 text-[11px]">
                  Вільно для бронювання
                </span>
              </div>
              <div className="flex items-center justify-between py-1.5">
                <span className="text-[#F2D17B]">СПА-зона (купіль і парна)</span>
                <div className="flex items-center gap-1.5 text-[10px]">
                  <span className="px-2 py-0.5 rounded bg-[#C09A18]/25 text-[#F2D17B]">
                    16:00–18:00 Бронь
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white/10 text-stone-400">
                    18:00 Перерва
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                    19:00 Вільно
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Блок 2 (5 колонок): Конструктор додаткових послуг */}
          <div className="md:col-span-5 rounded-2xl bg-[#FDFCFA] border border-[#161618]/10 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-[#8C6D0F]">
                <span>Автоматичний допродаж</span>
                <span>+30% до середнього чека</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#161618]">
                Додаткові послуги бази продають себе самі
              </h3>
              <p className="text-xs sm:text-sm text-[#161618]/75 leading-relaxed">
                Оформлюючи бронювання, гість сам обирає потрібні опції з вашого каталогу. Система автоматично додає їх до суми замовлення та показує персоналу, що підготувати до заїзду.
              </p>
            </div>

            {/* Макет вибору опцій */}
            <div className="rounded-xl bg-[#F6F4EF] border border-[#161618]/10 p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-[#161618]/15">
                <span className="font-semibold text-[#161618]">
                  ✓ Сніданок із локальних продуктів (на двох)
                </span>
                <span className="font-mono font-bold text-[#8C6D0F]">+650 ₴</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-[#161618]/15">
                <span className="font-semibold text-[#161618]">
                  ✓ Набір для барбекю та сухі дрова для вогнища
                </span>
                <span className="font-mono font-bold text-[#8C6D0F]">+350 ₴</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-white/60 border border-[#161618]/8 text-[#161618]/60">
                <span>+ Ароматні трави для купелі та халати</span>
                <span className="font-mono">+450 ₴</span>
              </div>
            </div>
          </div>

          {/* Блок 3 (4 колонки): Тарифи вихідного дня та сезонів */}
          <div className="md:col-span-4 rounded-2xl bg-[#FDFCFA] border border-[#161618]/10 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#8C6D0F]">
                Гнучке ціноутворення
              </div>
              <h3 className="text-xl font-extrabold text-[#161618]">
                Тарифи буднів, вихідних, свят і знижки за тривалість
              </h3>
              <p className="text-xs sm:text-sm text-[#161618]/75 leading-relaxed">
                Задайте базову ціну буднів, автоматичну націнку на п’ятницю–неділю чи святкові дати, а також знижку при бронюванні від 3 діб.
              </p>
            </div>

            <div className="rounded-xl bg-[#F6F4EF] border border-[#161618]/10 p-3.5 space-y-1.5 font-mono text-xs">
              <div className="flex justify-between py-1 border-b border-[#161618]/8">
                <span className="text-[#161618]/70">Пн – Чт (будні):</span>
                <span className="font-bold text-[#161618]">3 200 ₴ / доба</span>
              </div>
              <div className="flex justify-between py-1 border-b border-[#161618]/8">
                <span className="text-[#161618]/70">Пт – Нд (вихідні):</span>
                <span className="font-bold text-[#8C6D0F]">4 200 ₴ / доба</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-[#161618]/70">Від 3+ діб поспіль:</span>
                <span className="font-bold text-emerald-700">-10% автоматично</span>
              </div>
            </div>
          </div>

          {/* Блок 4 (4 колонки): Пряме посилання для соцмереж та карт */}
          <div className="md:col-span-4 rounded-2xl bg-[#FDFCFA] border border-[#161618]/10 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#8C6D0F]">
                Власна вітрина без конкурентів
              </div>
              <h3 className="text-xl font-extrabold text-[#161618]">
                Персональна сторінка для Instagram, TikTok і Google Maps
              </h3>
              <p className="text-xs sm:text-sm text-[#161618]/75 leading-relaxed">
                На відміну від каталогів-агрегаторів, на вашій сторінці немає пропозицій сусідніх баз. Увесь трафік із вашої реклами конвертується виключно у ваші броні.
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#161618] text-white font-mono text-xs space-y-2">
              <div className="text-[10px] text-stone-400 uppercase">
                Ваше пряме посилання:
              </div>
              <div className="truncate text-[#F2D17B] font-semibold">
                glampick.ua/locations/vasha-baza
              </div>
            </div>
          </div>

          {/* Блок 5 (4 колонки): Завдаток на ФОП */}
          <div className="md:col-span-4 rounded-2xl bg-[#FDFCFA] border border-[#161618]/10 p-6 sm:p-8 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#8C6D0F]">
                Гарантія заїзду гостя
              </div>
              <h3 className="text-xl font-extrabold text-[#161618]">
                Бронювання фіксується лише після внесення завдатку
              </h3>
              <p className="text-xs sm:text-sm text-[#161618]/75 leading-relaxed">
                Оберіть розмір передоплати (30%, 50% або 100%). Кошти зараховуються напряму на ваш ФОП — жодних «забронюйте на словах, ми точно приїдемо».
              </p>
            </div>

            <div className="rounded-xl bg-[#F6F4EF] border border-[#161618]/10 p-3.5 font-mono text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-[#161618]/70">Сума замовлення:</span>
                <span className="font-bold">5 400 ₴</span>
              </div>
              <div className="flex justify-between text-emerald-800 font-bold">
                <span>Завдаток зараз (50%):</span>
                <span>2 700 ₴ → на ваш ФОП</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LandingFeaturesBento;
