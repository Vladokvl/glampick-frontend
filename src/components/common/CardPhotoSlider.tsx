'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, ImageOff, Maximize2 } from 'lucide-react';
import { ImageLightboxModal } from './ImageLightboxModal';

interface CardPhotoSliderProps {
  images?: string[];
  title: string;
  aspectClass?: string;
  fallbackText?: string;
  badge?: React.ReactNode;
  children?: React.ReactNode; // Optional overlay content (like price/timer)
}

export function CardPhotoSlider({
  images = [],
  title,
  aspectClass = 'aspect-[16/10]',
  fallbackText = 'Без фотографії',
  badge,
  children,
}: CardPhotoSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const validImages = Array.isArray(images) ? images.filter(Boolean) : [];
  const count = validImages.length;

  const handlePrev = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev - 1 + count) % count);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex((prev) => (prev + 1) % count);
  };

  const handleOpenLightbox = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (count > 0) {
      setLightboxOpen(true);
    }
  };

  return (
    <>
      <div
        onClick={count > 0 ? handleOpenLightbox : undefined}
        className={`group/slider relative w-full overflow-hidden bg-stone-100 ${aspectClass} ${count > 0 ? 'cursor-pointer' : ''}`}
      >
        {count > 0 ? (
          <>
            <Image
              src={validImages[currentIndex] || validImages[0]}
              alt={`${title} — фото ${currentIndex + 1}`}
              fill
              unoptimized
              className="object-cover group-hover/slider:scale-105 transition-transform duration-500"
            />

            {/* Gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

            {/* Navigation arrows (shown when more than 1 image) */}
            {count > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrev}
                  className="absolute left-2 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-[#1A1A1E]/70 hover:bg-[#1A1A1E] text-white opacity-100 sm:opacity-0 sm:group-hover/slider:opacity-100 transition-opacity cursor-pointer shadow-sm backdrop-blur-xs"
                  title="Попереднє фото"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="absolute right-2 top-1/2 -translate-y-1/2 z-20 p-1.5 rounded-full bg-[#1A1A1E]/70 hover:bg-[#1A1A1E] text-white opacity-100 sm:opacity-0 sm:group-hover/slider:opacity-100 transition-opacity cursor-pointer shadow-sm backdrop-blur-xs"
                  title="Наступне фото"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </>
            )}

            {/* Photo counter and zoom icon */}
            <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5">
              {count > 1 && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold bg-[#1A1A1E]/80 text-white backdrop-blur-md">
                  {currentIndex + 1}/{count}
                </span>
              )}
              <button
                type="button"
                onClick={handleOpenLightbox}
                className="p-1 rounded-md bg-[#1A1A1E]/80 hover:bg-[#1A1A1E] text-white opacity-100 sm:opacity-0 sm:group-hover/slider:opacity-100 transition-opacity cursor-pointer backdrop-blur-md shadow-xs"
                title="Відкрити фото на весь екран"
              >
                <Maximize2 className="w-3.5 h-3.5 text-[#C09A18]" />
              </button>
            </div>

            {/* Pagination dots (when more than 1 photo) */}
            {count > 1 && (
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 bg-[#1A1A1E]/60 backdrop-blur-xs px-2 py-1 rounded-full">
                {validImages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setCurrentIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === currentIndex ? 'w-4 bg-[#C09A18]' : 'w-1.5 bg-white/50 hover:bg-white'
                    }`}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-stone-400 bg-stone-100">
            <ImageOff className="w-8 h-8 stroke-[1.5] mb-1 text-stone-300" />
            <span className="text-xs text-stone-400">{fallbackText}</span>
          </div>
        )}

        {/* Custom badge top-left if provided */}
        {badge && (
          <div className="absolute top-2.5 left-2.5 z-20 pointer-events-auto">
            {badge}
          </div>
        )}

        {/* Custom overlay children (e.g. price/timer at bottom) */}
        {children && (
          <div className="absolute bottom-2.5 left-2.5 right-2.5 z-10 pointer-events-none">
            {children}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {count > 0 && (
        <ImageLightboxModal
          isOpen={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          images={validImages}
          currentIndex={currentIndex}
          onIndexChange={setCurrentIndex}
          title={title}
        />
      )}
    </>
  );
}

export default CardPhotoSlider;
