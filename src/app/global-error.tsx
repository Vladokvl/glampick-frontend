'use client';

import React from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="uk">
      <body className="min-h-screen bg-[#ECECEE] text-[#1A1A1E] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#1A1A1E]/10 text-center shadow-lg space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-[#C09A18] flex items-center justify-center mx-auto text-xl font-bold">
            !
          </div>
          <h2 className="text-xl font-bold text-[#1A1A1E]">Виникла системна помилка</h2>
          <p className="text-xs text-[#1A1A1E]/60 leading-relaxed">
            Будь ласка, спробуйте перезавантажити сторінку.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            className="w-full py-2.5 px-4 bg-[#1A1A1E] hover:bg-[#2D2A26] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
          >
            Спробувати знову
          </button>
        </div>
      </body>
    </html>
  );
}
