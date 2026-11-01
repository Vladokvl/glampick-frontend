'use client';

import React, { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[50vh] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-[#1A1A1E]/10 text-center shadow-sm space-y-4">
        <h2 className="text-xl font-bold text-[#1A1A1E]">Щось пішло не так</h2>
        <p className="text-xs text-[#1A1A1E]/60 leading-relaxed">
          Виникла непередбачувана помилка при завантаженні цієї частини сторінки.
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="w-full py-2.5 px-4 bg-[#1A1A1E] hover:bg-[#2D2A26] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
        >
          Спробувати знову
        </button>
      </div>
    </div>
  );
}
