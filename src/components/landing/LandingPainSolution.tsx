'use client';

import React from 'react';
import { Layers, Clock, AlertTriangle, CheckCircle2, ShieldOff, ShieldCheck, DollarSign } from 'lucide-react';

export function LandingPainSolution() {
  const comparisons = [
    {
      title: 'Спільні чаші чанів та купелі',
      problem:
        'У вас 3 геокуполи, але 1 чан. У звичайних готельних програмах неможливо зв’язати будиночок із чаном: гість бронює котедж і впевнений, що чан вільний, а там уже відпочивають сусіди.',
      solution:
        'Технологія Shared Asset в GlamPick. Коли чан займають гості купола або клієнти «з вулиці», він автоматично зникає з вибору для решти котеджів на цей період. Нуль накладок.',
      icon: Layers,
    },
    {
      title: 'Час підготовки: злив води та розпал',
      problem:
        'Чан — це не просто ключ від номера. Після кожного сеансу потрібно злити воду, продезінфікувати чашу, набрати джерельну воду та розпалити дровами (від 45 до 90 хв). Гості приїжджають, а вода ще холодна.',
      solution:
        'Автоматичні буфери перерв. Ви вказуєте необхідний час на обслуговування (наприклад, 60 хв). GlamPick автоматично блокує цей проміжок у розкладі після кожного сеансу.',
      icon: Clock,
    },
    {
      title: 'Замовлення додатків та опцій',
      problem:
        'Гості пишуть у Viber чи Direct: «А чи є трави? А скільки віник? А якщо ми хочемо +1 годину?». Адміністратор годинами вручну рахує суми та перевіряє чеки.',
      solution:
        'Вбудований конструктор сеансу. Гість прямо у формі обирає трав’яні збори, цитрусове наповнення, карпатський чай чи додаткові години. Сума розраховується миттєво.',
      icon: DollarSign,
    },
    {
      title: '15–20% комісії агрегаторів',
      problem:
        'Агрегатори забирають левову частку заробітку з кожного бронювання, а в їхньому каталозі ваші постійні гості бачать десятки ваших конкурентів по сусідству.',
      solution:
        'Ваша власна брендована вітрина. 0% комісії з платежів. Ви ставите посилання у свій Instagram, TikTok чи сайт, і 100% доходу надходить прямо на ваш рахунок або картку ФОП.',
      icon: ShieldCheck,
    },
  ];

  return (
    <section id="solution" className="py-20 border-b border-[#1A1A1E]/10 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-[#C09A18]">
            Специфіка релакс-бізнесу
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1A1A1E] tracking-tight">
            Чому звичайні готельні системи не працюють для глемпінгів і чанів?
          </h2>
          <p className="text-sm sm:text-base text-[#1A1A1E]/70 leading-relaxed">
            Готельні CRM розраховані на однакові кімнати. Глемпінг — це комбінація добового проживання та складного погодинного СПА-розкладу. GlamPick закриває цю прірву.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-8">
          {comparisons.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="rounded-3xl border border-[#1A1A1E]/10 bg-[#ECECEE]/30 p-6 sm:p-8 flex flex-col justify-between space-y-6 hover:border-[#C09A18] transition-all"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#1A1A1E] text-[#C09A18] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-lg sm:text-xl font-bold text-[#1A1A1E]">
                      {item.title}
                    </h3>
                  </div>

                  {/* Problem */}
                  <div className="p-4 rounded-2xl bg-red-50 border border-red-200/70 text-xs text-red-950 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-red-900">
                      <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                      <span>Як буває без GlamPick:</span>
                    </div>
                    <p className="leading-relaxed text-red-900/80">{item.problem}</p>
                  </div>

                  {/* Solution */}
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/70 text-xs text-emerald-950 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>Як це вирішує GlamPick:</span>
                    </div>
                    <p className="leading-relaxed text-emerald-900/80">{item.solution}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default LandingPainSolution;
