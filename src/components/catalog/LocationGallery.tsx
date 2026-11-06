'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, Images, Sparkles, Maximize2 } from 'lucide-react';
import { ImageLightboxModal } from '@/components/common/ImageLightboxModal';

interface LocationGalleryProps {
  images: string[];
  locationName: string;
}

export function LocationGallery({ images, locationName }: LocationGalleryProps) {
  const [sliderIndex, setSliderIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const validImages = images && images.length > 0
    ? images
    : ['https://images.unsplash.com/photo-1587061949409-02df41d5e562?q=80&w=1200'];

  const count = validImages.length;

  const openLightboxAt = (idx: number) => {
    setLightboxIndex(idx);
    setLightboxOpen(true);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSliderIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSliderIndex((prev) => (prev + 1) % count);
  };

  return (
    <>
      <div className="relative overflow-hidden rounded-3xl bg-[#1A1A1E]/5 p-2 border border-[#1A1A1E]/10">
        {/* CASE 1: 1 photo */}
        {count === 1 && (
          <div
            onClick={() => openLightboxAt(0)}
            className="group relative aspect-[16/9] md:aspect-[21/9] w-full overflow-hidden rounded-2xl bg-stone-200 cursor-pointer"
          >
            <Image
              src={validImages[0]}
              alt={locationName}
              fill
              priority
              unoptimized
              className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="absolute top-4 left-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#1A1A1E]/85 text-white border border-white/20 backdrop-blur-md shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-[#C09A18]" />
                <span>Офіційна сторінка комплексу</span>
              </span>
            </div>
            <div className="absolute bottom-4 right-4 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-[#1A1A1E] shadow-md">
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Збільшити фото</span>
              </span>
            </div>
          </div>
        )}

        {/* CASE 2: Exactly 2 photos (Equal balanced 2-column grid, NO fallback duplicate!) */}
        {count === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {validImages.map((img, idx) => (
              <div
                key={idx}
                onClick={() => openLightboxAt(idx)}
                className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-stone-200 cursor-pointer"
              >
                <Image
                  src={img}
                  alt={`${locationName} — фото ${idx + 1}`}
                  fill
                  priority={idx === 0}
                  unoptimized
                  className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                {idx === 0 && (
                  <div className="absolute top-4 left-4">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#1A1A1E]/85 text-white border border-white/20 backdrop-blur-md shadow-sm">
                      <Sparkles className="w-3.5 h-3.5 text-[#C09A18]" />
                      <span>Офіційна сторінка комплексу</span>
                    </span>
                  </div>
                )}
                <div className="absolute bottom-4 right-4 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-white text-[#1A1A1E] shadow-sm">
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Фото {idx + 1} з 2</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* CASE 3: Exactly 3 photos (1 large left + 2 stacked right) */}
        {count === 3 && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
            <div
              onClick={() => openLightboxAt(0)}
              className="group relative aspect-[16/10] md:col-span-8 overflow-hidden rounded-2xl bg-stone-200 cursor-pointer"
            >
              <Image
                src={validImages[0]}
                alt={locationName}
                fill
                priority
                unoptimized
                className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
              <div className="absolute top-4 left-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#1A1A1E]/85 text-white border border-white/20 backdrop-blur-md shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-[#C09A18]" />
                  <span>Офіційна сторінка комплексу</span>
                </span>
              </div>
              <div className="absolute bottom-4 right-4 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-[#1A1A1E] shadow-md">
                  <Images className="w-3.5 h-3.5 text-[#C09A18]" />
                  <span>Всі фото (3)</span>
                </span>
              </div>
            </div>

            <div className="hidden md:grid md:col-span-4 grid-rows-2 gap-2">
              <div
                onClick={() => openLightboxAt(1)}
                className="group relative overflow-hidden rounded-2xl bg-stone-200 cursor-pointer"
              >
                <Image
                  src={validImages[1]}
                  alt={`${locationName} — фото 2`}
                  fill
                  unoptimized
                  className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
              </div>
              <div
                onClick={() => openLightboxAt(2)}
                className="group relative overflow-hidden rounded-2xl bg-stone-200 cursor-pointer"
              >
                <Image
                  src={validImages[2]}
                  alt={`${locationName} — фото 3`}
                  fill
                  unoptimized
                  className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* CASE 4: More than 3 photos (Interactive Hero Slider with Dots & Lightbox) */}
        {count > 3 && (
          <div className="relative">
            <div
              onClick={() => openLightboxAt(sliderIndex)}
              className="group relative aspect-[16/9] md:aspect-[21/9] w-full overflow-hidden rounded-2xl bg-stone-200 cursor-pointer"
            >
              <Image
                src={validImages[sliderIndex]}
                alt={`${locationName} — слайд ${sliderIndex + 1}`}
                fill
                priority
                unoptimized
                className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

              {/* Badge top-left */}
              <div className="absolute top-4 left-4">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#1A1A1E]/85 text-white border border-white/20 backdrop-blur-md shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 text-[#C09A18]" />
                  <span>Офіційна сторінка комплексу</span>
                </span>
              </div>

              {/* Prev / Next controls */}
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#1A1A1E]/75 hover:bg-[#1A1A1E] text-white border border-white/20 backdrop-blur-md transition-all cursor-pointer shadow-md"
                title="Попереднє фото"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#1A1A1E]/75 hover:bg-[#1A1A1E] text-white border border-white/20 backdrop-blur-md transition-all cursor-pointer shadow-md"
                title="Наступне фото"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Bottom controls: Dots & All Photos Button */}
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-white">
                {/* Dots */}
                <div className="flex items-center gap-1.5 bg-[#1A1A1E]/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                  {validImages.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSliderIndex(idx);
                      }}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === sliderIndex ? 'w-5 bg-[#C09A18]' : 'w-2 bg-white/40 hover:bg-white/80'
                      }`}
                    />
                  ))}
                  <span className="ml-2 text-xs font-mono font-bold tabular-nums">
                    {sliderIndex + 1} / {count}
                  </span>
                </div>

                {/* View all photos button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    openLightboxAt(sliderIndex);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-[#1A1A1E] hover:bg-[#ECECEE] shadow-md transition-all cursor-pointer"
                >
                  <Images className="w-4 h-4 text-[#C09A18]" />
                  <span>Всі фото ({count})</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      <ImageLightboxModal
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        images={validImages}
        currentIndex={lightboxIndex}
        onIndexChange={setLightboxIndex}
        title={locationName}
      />
    </>
  );
}

export default LocationGallery;
