import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { Location } from '@/lib/types';

export function LocationCard({ location }: { location: Location }) {
  const heroImage =
    location.images && location.images.length > 0
      ? location.images[0].startsWith('http')
        ? location.images[0]
        : `${process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000'}${location.images[0]}`
      : 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?q=80&w=1200&auto=format&fit=crop';

  return (
    <Link
      href={`/locations/${location.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-[#DCD6CC] bg-white transition-colors hover:border-[#14291D]"
    >
      {/* Photo Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100">
        <Image
          src={heroImage}
          alt={location.name}
          fill
          unoptimized
          className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute left-4 bottom-3.5 right-4 flex items-center justify-between text-xs text-white/95 tabular-nums">
          <span className="uppercase tracking-[0.14em] font-medium">
            {location.city}
          </span>
          {location.allowDeposit && location.depositPercent ? (
            <span className="text-white/85">
              Завдаток {location.depositPercent}% онлайн
            </span>
          ) : null}
        </div>
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-display text-2xl font-normal text-stone-900 group-hover:text-[#14291D] transition-colors">
            {location.name}
          </h3>
          <span className="text-xs text-stone-500 tabular-nums shrink-0">
            {location.address}
          </span>
        </div>

        <p className="mt-3 line-clamp-2 text-sm text-stone-600 leading-relaxed flex-1">
          {location.description || 'Затишний відпочинок посеред незайманої природи.'}
        </p>

        {/* Structured specification strip */}
        <div className="mt-6 pt-4 border-t border-[#EAE5DC] flex items-center justify-between text-xs text-stone-600 tabular-nums">
          <div className="flex items-center gap-3">
            {location._count?.accommodations !== undefined && (
              <span>
                <strong className="font-semibold text-stone-900">
                  {location._count.accommodations}
                </strong>{' '}
                {location._count.accommodations === 1 ? 'будиночок' : 'будиночки'}
              </span>
            )}
            {location._count?.services !== undefined && location._count.services > 0 && (
              <>
                <span className="text-stone-300">·</span>
                <span>
                  <strong className="font-semibold text-stone-900">
                    {location._count.services}
                  </strong>{' '}
                  СПА-послуги (чан / джакузі)
                </span>
              </>
            )}
          </div>

          <span className="inline-flex items-center gap-1 font-semibold text-[#14291D]">
            Переглянути
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
