'use client';

import React, { useState, useRef, useMemo, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { adminApi } from '@/lib/api/admin';
import { toast } from 'sonner';
import {
  UploadCloud,
  Image as ImageIcon,
  Link2,
  Trash2,
  Loader2,
  Plus,
  AlertCircle,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadImagesModalProps {
  isOpen: boolean;
  onOpenChange?: (open: boolean) => void;
  onClose?: () => void;
  folder?: 'locations' | 'accommodations' | 'services' | 'general';
  onUploaded?: (urls: string[]) => void;
  onUploadSuccess?: (urls: string[]) => void;
  onSuccess?: (urls: string[]) => void;
}

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILES_COUNT = 10;
const MAX_FILE_SIZE_MB = 15;

export function UploadImagesModal({
  isOpen,
  onOpenChange,
  onClose,
  folder = 'general',
  onUploaded,
  onUploadSuccess,
  onSuccess,
}: UploadImagesModalProps) {
  const notifyUploaded = (urls: string[]) => {
    onUploaded?.(urls);
    onUploadSuccess?.(urls);
    onSuccess?.(urls);
  };
  const [activeTab, setActiveTab] = useState<'files' | 'urls'>('files');
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const [urlInput, setUrlInput] = useState('');
  const [manualUrls, setManualUrls] = useState<string[]>([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Створення URL прев'ю для вибраних файлів
  const filePreviews = useMemo(() => {
    return selectedFiles.map((file) => ({
      file,
      previewUrl: URL.createObjectURL(file),
    }));
  }, [selectedFiles]);

  // Звільнення пам'яті прев'ю
  useEffect(() => {
    return () => {
      filePreviews.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [filePreviews]);

  // Обробка вставки фото з буфера обміну (Ctrl+V / скріншоти)
  useEffect(() => {
    if (!isOpen) return;

    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      const pastedFiles: File[] = [];
      for (let i = 0; i < items.length; i++) {
        const item = items[i];
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            pastedFiles.push(file);
          }
        }
      }

      if (pastedFiles.length > 0) {
        processIncomingFiles(pastedFiles);
        toast.info(`Вставлено ${pastedFiles.length} фото зі скріншота`);
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [isOpen]);

  // Скидання стану при закритті модалки
  const handleOpenChange = (open: boolean) => {
    if (!open && !isUploading) {
      setSelectedFiles([]);
      setManualUrls([]);
      setUrlInput('');
      setIsDragging(false);
      onClose?.();
    }
    onOpenChange?.(open);
  };

  // Валідація та додавання файлів
  const processIncomingFiles = (incomingList: FileList | File[]) => {
    const rawFiles = Array.from(incomingList);

    const validMimeFiles = rawFiles.filter((file) =>
      ALLOWED_MIME_TYPES.includes(file.type)
    );

    if (validMimeFiles.length < rawFiles.length) {
      toast.error('Деякі файли пропущено: дозволені лише формати JPG, PNG та WEBP');
    }

    const validSizeFiles = validMimeFiles.filter(
      (file) => file.size <= MAX_FILE_SIZE_MB * 1024 * 1024
    );

    if (validSizeFiles.length < validMimeFiles.length) {
      toast.error(`Деякі файли перевищують ліміт ${MAX_FILE_SIZE_MB} МБ`);
    }

    setSelectedFiles((prev) => {
      const combined = [...prev, ...validSizeFiles];
      if (combined.length > MAX_FILES_COUNT) {
        toast.error(`Максимальна кількість одночасного завантаження — ${MAX_FILES_COUNT} фото`);
        return combined.slice(0, MAX_FILES_COUNT);
      }
      return combined;
    });
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processIncomingFiles(e.dataTransfer.files);
    }
  };

  const handleRemoveFile = (indexToRemove: number) => {
    setSelectedFiles((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Відправка файлів на сервер
  const handleUploadFiles = async () => {
    if (selectedFiles.length === 0) {
      toast.error('Оберіть хоча б одне фото для завантаження');
      return;
    }

    try {
      setIsUploading(true);
      const res: any = await adminApi.uploadImages(selectedFiles, folder);
      const urls: string[] = Array.isArray(res)
        ? res.map((item: any) => (typeof item === 'string' ? item : item?.url)).filter(Boolean)
        : Array.isArray(res?.urls)
        ? res.urls
        : [];

      if (urls.length > 0) {
        toast.success(`Успішно завантажено фото: ${urls.length}`);
        notifyUploaded(urls);
        handleOpenChange(false);
      } else {
        throw new Error('Порожня відповідь від сервера');
      }
    } catch (error: any) {
      console.warn('File upload error:', error);
      toast.error(
        'Помилка завантаження файлів на сервер. Ви можете додати прямі посилання у вкладці "Вказати URL".'
      );
    } finally {
      setIsUploading(false);
    }
  };

  // Робота з ручними URL
  const handleAddManualUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;

    try {
      const parsed = new URL(trimmed);
      if (!['http:', 'https:'].includes(parsed.protocol)) {
        toast.error('Посилання повинно починатися з http:// або https://');
        return;
      }
    } catch {
      toast.error('Введіть коректну URL-адресу зображення');
      return;
    }

    if (manualUrls.includes(trimmed)) {
      toast.error('Це посилання вже додано до списку');
      return;
    }

    if (manualUrls.length >= MAX_FILES_COUNT) {
      toast.error(`Ліміт досягнуто (максимум ${MAX_FILES_COUNT} посилань)`);
      return;
    }

    setManualUrls((prev) => [...prev, trimmed]);
    setUrlInput('');
  };

  const handleRemoveManualUrl = (indexToRemove: number) => {
    setManualUrls((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleSaveManualUrls = () => {
    if (manualUrls.length === 0) {
      toast.error('Додайте хоча б одне дійсне посилання на зображення');
      return;
    }

    notifyUploaded(manualUrls);
    toast.success(`Додано зображень за посиланням: ${manualUrls.length}`);
    handleOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col p-6 rounded-2xl border border-[#1A1A1E]/15 bg-white shadow-xl overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold tracking-tight text-[#1A1A1E]">
            Додавання зображень
          </DialogTitle>
          <DialogDescription className="text-[#1A1A1E]/60 text-xs">
            Завантажте файли з комп'ютера або додайте прямі посилання на зображення
          </DialogDescription>
        </DialogHeader>

        {/* Перемикач вкладок */}
        <div className="flex border-b border-[#1A1A1E]/10 mt-2">
          <button
            type="button"
            onClick={() => setActiveTab('files')}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer',
              activeTab === 'files'
                ? 'border-[#C09A18] text-[#1A1A1E]'
                : 'border-transparent text-[#1A1A1E]/50 hover:text-[#1A1A1E]'
            )}
          >
            <UploadCloud className="h-4 w-4" />
            Завантажити файли {selectedFiles.length > 0 && `(${selectedFiles.length})`}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('urls')}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer',
              activeTab === 'urls'
                ? 'border-[#C09A18] text-[#1A1A1E]'
                : 'border-transparent text-[#1A1A1E]/50 hover:text-[#1A1A1E]'
            )}
          >
            <Link2 className="h-4 w-4" />
            Вказати URL вручну {manualUrls.length > 0 && `(${manualUrls.length})`}
          </button>
        </div>

        {/* Контент вкладок */}
        <div className="flex-1 overflow-y-auto py-4 min-h-[260px]">
          {activeTab === 'files' ? (
            <div className="space-y-4">
              {/* Dropzone */}
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3',
                  isDragging
                    ? 'border-stone-800 bg-stone-50'
                    : 'border-stone-300 hover:border-stone-400 bg-stone-50/50'
                )}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept={ALLOWED_MIME_TYPES.join(',')}
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files) {
                      processIncomingFiles(e.target.files);
                      e.target.value = '';
                    }
                  }}
                />

                <div className="p-3 bg-white rounded-full shadow-xs border border-stone-200 text-stone-600">
                  <UploadCloud className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-stone-800">
                    Натисніть або перетягніть файли сюди
                  </p>
                  <p className="text-xs text-stone-500 mt-1">
                    JPG, PNG або WEBP • Також можна натиснути <kbd className="px-1 py-0.5 bg-stone-100 rounded text-stone-700 font-mono text-[10px]">Ctrl+V</kbd> для вставки скріншота
                  </p>
                </div>
              </div>

              {/* Сітка вибраних файлів */}
              {selectedFiles.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-stone-700 uppercase tracking-wider">
                      Вибрані фото ({selectedFiles.length}/{MAX_FILES_COUNT})
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedFiles([])}
                      className="text-xs text-rose-600 hover:text-rose-700 font-medium"
                    >
                      Очистити всі
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                    {filePreviews.map(({ file, previewUrl }, idx) => (
                      <div
                        key={`${file.name}-${idx}`}
                        className="group relative aspect-square rounded-lg overflow-hidden border border-stone-200 bg-stone-100 shadow-xs"
                      >
                        <img
                          src={previewUrl}
                          alt={file.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveFile(idx);
                            }}
                            className="p-1.5 bg-white/90 hover:bg-white text-rose-600 rounded-full transition-transform hover:scale-110 shadow-sm"
                            title="Видалити"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 to-transparent p-1.5">
                          <p className="text-[10px] text-white truncate text-center">
                            {(file.size / (1024 * 1024)).toFixed(1)} MB
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Поле додавання URL */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-stone-700 uppercase tracking-wider block">
                  Введіть пряме посилання на зображення
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/photo-..."
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddManualUrl();
                      }
                    }}
                    className="flex-1 px-3 py-2 text-sm bg-white border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-stone-400 focus:border-stone-400 text-stone-900"
                  />
                  <button
                    type="button"
                    onClick={handleAddManualUrl}
                    className="px-4 py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 shrink-0"
                  >
                    <Plus className="h-4 w-4" />
                    Додати
                  </button>
                </div>
                <p className="text-xs text-stone-500">
                  Підтримуються прямі посилання з Unsplash, хмарних сховищ або сторонніх сайтів.
                </p>
              </div>

              {/* Список доданих URL */}
              {manualUrls.length > 0 ? (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-stone-700 uppercase tracking-wider">
                      Додані посилання ({manualUrls.length}/{MAX_FILES_COUNT})
                    </span>
                    <button
                      type="button"
                      onClick={() => setManualUrls([])}
                      className="text-xs text-rose-600 hover:text-rose-700 font-medium"
                    >
                      Очистити всі
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                    {manualUrls.map((url, idx) => (
                      <div
                        key={idx}
                        className="group relative aspect-square rounded-lg overflow-hidden border border-stone-200 bg-stone-100 shadow-xs"
                      >
                        <img
                          src={url}
                          alt={`manual-${idx}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src =
                              'https://placehold.co/400x400/f5f5f4/78716c?text=Invalid+Image';
                          }}
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-2">
                          <button
                            type="button"
                            onClick={() => handleRemoveManualUrl(idx)}
                            className="p-1.5 bg-white/90 hover:bg-white text-rose-600 rounded-full transition-transform hover:scale-110 shadow-sm"
                            title="Видалити"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="border border-stone-200 bg-stone-50 rounded-lg p-6 text-center text-stone-500 text-sm flex flex-col items-center justify-center gap-2">
                  <ImageIcon className="h-8 w-8 text-stone-400" />
                  <p>Список посилань порожній. Вставте URL зверху та натисніть "Додати".</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Футер */}
        <DialogFooter className="mt-2 pt-4 border-t border-[#1A1A1E]/10 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
          <button
            type="button"
            disabled={isUploading}
            onClick={() => handleOpenChange(false)}
            className="px-4 py-2 border border-[#1A1A1E]/15 text-[#1A1A1E] rounded-xl text-sm font-semibold hover:bg-[#ECECEE]/50 transition-colors disabled:opacity-50 cursor-pointer"
          >
            Скасувати
          </button>

          {activeTab === 'files' ? (
            <button
              type="button"
              disabled={isUploading || selectedFiles.length === 0}
              onClick={handleUploadFiles}
              className="px-5 py-2 bg-[#C09A18] hover:bg-[#A88512] text-[#1A1A1E] rounded-xl text-sm font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] cursor-pointer"
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#1A1A1E]" />
                  Завантаження...
                </>
              ) : (
                <>
                  <UploadCloud className="h-4 w-4" />
                  Завантажити {selectedFiles.length > 0 ? `(${selectedFiles.length})` : ''}
                </>
              )}
            </button>
          ) : (
            <button
              type="button"
              disabled={manualUrls.length === 0}
              onClick={handleSaveManualUrls}
              className="px-5 py-2 bg-[#C09A18] hover:bg-[#A88512] text-[#1A1A1E] rounded-xl text-sm font-semibold transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-xs active:scale-[0.98] cursor-pointer"
            >
              <Link2 className="h-4 w-4" />
              Зберегти посилання {manualUrls.length > 0 ? `(${manualUrls.length})` : ''}
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
