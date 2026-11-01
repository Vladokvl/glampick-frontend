'use client';

import React, { useEffect, useCallback } from 'react';
import Image from 'next/image';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';

interface ImageLightboxModalProps {
  isOpen: boolean;
  onClose: () => void;
  images: string[];
  currentIndex: number;
  onIndexChange: (index: number) => void;
  title?: string;
}

export function ImageLightboxModal({
  isOpen,
  onClose,
  images,
  currentIndex,
  onIndexChange,
  title,
}: ImageLightboxModalProps) {
  const total = images.length;

  const handlePrev = useCallback(() => {
    onIndexChange((currentIndex - 1 + total) % total);
  }, [currentIndex, total, onIndexChange]);

  const handleNext = useCallback(() => {
    onIndexChange((currentIndex + 1) % total);
  }, [currentIndex, total, onIndexChange]);

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        handleNext();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handlePrev, handleNext, onClose]);

  if (!isOpen || total === 0) return null;

  const currentImage = images[currentIndex] || images[0];

  return (
    <DialogPrimitive.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        {/* Dark Backdrop */}
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />

        {/* Modal Window: True full-screen layout, no translate offsets */}
        <DialogPrimitive.Content
          className="fixed inset-0 z-50 flex flex-col justify-between w-screen h-screen bg-[#1A1A1E]/95 text-white outline-none select-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
        >
          <DialogPrimitive.Title className="sr-only">
            {title ? `Перегляд фото: ${title}` : 'Галерея фотографій'}
          </DialogPrimitive.Title>

          {/* Top Bar */}
          <div className="flex items-center justify-between px-6 py-4 z-10 bg-gradient-to-b from-[#1A1A1E] to-transparent shrink-0">
            <div className="flex items-center gap-3">
              {title && (
                <span className="text-sm font-bold tracking-tight text-white/90 truncate max-w-[200px] sm:max-w-md">
                  {title}
                </span>
              )}
              <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-white/10 text-[#C09A18] border border-white/10 shrink-0">
                {currentIndex + 1} / {total}
              </span>
            </div>

            <DialogPrimitive.Close
              type="button"
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer border border-white/10"
              title="Закрити (Esc)"
            >
              <X className="w-5 h-5" />
            </DialogPrimitive.Close>
          </div>

          {/* Center: Main Image & Prev/Next Arrows */}
          <div className="relative flex-1 flex items-center justify-center p-4 md:p-8 min-h-0 w-full overflow-hidden">
            {total > 1 && (
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-4 md:left-8 z-20 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 transition-all cursor-pointer backdrop-blur-md shadow-lg"
                title="Попереднє (←)"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <div className="relative w-full h-full max-w-6xl max-h-[82vh] flex items-center justify-center">
              <Image
                src={currentImage}
                alt={title || `Фото ${currentIndex + 1}`}
                fill
                unoptimized
                priority
                className="object-contain"
              />
            </div>

            {total > 1 && (
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-4 md:right-8 z-20 p-3 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 transition-all cursor-pointer backdrop-blur-md shadow-lg"
                title="Наступне (→)"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          {/* Bottom Thumbnail Strip */}
          {total > 1 && (
            <div className="px-6 py-4 z-10 bg-gradient-to-t from-[#1A1A1E] to-transparent flex items-center justify-center gap-2 overflow-x-auto max-w-4xl mx-auto shrink-0 w-full">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onIndexChange(idx)}
                  className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                    idx === currentIndex
                      ? 'border-[#C09A18] scale-105 shadow-md ring-2 ring-[#C09A18]/50'
                      : 'border-transparent opacity-50 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={img}
                    alt={`Мініатюра ${idx + 1}`}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export default ImageLightboxModal;
