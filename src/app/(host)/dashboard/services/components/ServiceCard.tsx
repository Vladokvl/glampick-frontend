'use client';

import React from 'react';
import {
  Edit3,
  Trash2,
  Copy,
  Clock,
  Users,
  Layers,
  Wrench,
  PackagePlus,
  ImageOff,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Plus,
} from 'lucide-react';
import { Service, ServiceOption, SharedAsset } from '@/lib/types';
import { getCategoryBadge } from './services.helpers';

interface ServiceCardProps {
  service: Service;
  linkedAsset?: SharedAsset | null;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onAddOption: () => void;
  onEditOption: (option: ServiceOption) => void;
  onDeleteOption: (optionId: string, optionName: string) => void;
}

export const ServiceCard: React.FC<ServiceCardProps> = ({
  service,
  linkedAsset,
  isExpanded,
  onToggleExpand,
  onEdit,
  onDuplicate,
  onDelete,
  onAddOption,
  onEditOption,
  onDeleteOption,
}) => {
  const categoryBadge = getCategoryBadge(service.category);
  const totalBuffer = (service.bufferBeforeMin || 0) + (service.bufferAfterMin || 0);
  const effectiveBasePrice = service.basePrice ?? service.price ?? 0;
  const options = service.options || [];

  return (
    <div className="group bg-white rounded-2xl border border-[#1A1A1E]/10 overflow-hidden hover:border-[#C09A18] hover:shadow-sm transition-all flex flex-col shadow-xs">
      {/* Image & Top Badges */}
      <div className="relative h-48 w-full bg-stone-100 overflow-hidden">
        {service.images && service.images.length > 0 && service.images[0] ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={service.images[0]}
            alt={service.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-stone-400">
            <ImageOff className="w-8 h-8 stroke-[1.5] mb-1" />
            <span className="text-xs">Без фотографії</span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border backdrop-blur-md shadow-xs ${categoryBadge.className}`}
          >
            {categoryBadge.dotClassName && (
              <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${categoryBadge.dotClassName}`} />
            )}
            <span>{categoryBadge.label}</span>
          </span>

          {service.isStandalone && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-[#1A1A1E]/90 text-[#C09A18] border border-[#C09A18]/30 backdrop-blur-md shadow-sm">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Доступно без проживання
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
          <div>
            <div className="text-xs font-medium text-stone-300">Базова ціна</div>
            <div className="text-2xl font-extrabold font-mono tracking-tight tabular-nums drop-shadow-sm text-white">
              {effectiveBasePrice} ₴
            </div>
          </div>
          {service.durationMinutes ? (
            <div className="flex items-center gap-1.5 text-xs bg-[#1A1A1E]/80 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 text-white font-medium">
              <Clock className="w-3.5 h-3.5 text-[#C09A18]" />
              <span>{service.durationMinutes} хв</span>
            </div>
          ) : null}
        </div>
      </div>

      {/* Body Details */}
      <div className="p-5 flex-1 flex flex-col space-y-4">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-lg text-[#1A1A1E] line-clamp-1">
              {service.name}
            </h3>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={onDuplicate}
                className="p-1.5 rounded-lg text-stone-400 hover:text-[#1A1A1E] hover:bg-[#ECECEE] transition-colors cursor-pointer"
                title="Копіювати послугу з усіма слотами та налаштуваннями"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onEdit}
                className="p-1.5 rounded-lg text-stone-400 hover:text-[#1A1A1E] hover:bg-[#ECECEE] transition-colors cursor-pointer"
                title="Редагувати послугу"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onDelete}
                className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                title="Видалити послугу"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {service.description && (
            <p className="text-xs text-stone-500 mt-1 line-clamp-2">
              {service.description}
            </p>
          )}
        </div>

        {/* Metadata Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
          {service.pricePerExtraHour > 0 && (
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5F5F7] text-[#1A1A1E] border border-[#1A1A1E]/10">
              <span className="font-bold tabular-nums">+{service.pricePerExtraHour} ₴</span>
              <span className="text-stone-400">/дод. год</span>
            </div>
          )}

          {totalBuffer > 0 && (
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-300">
              <Wrench className="w-3.5 h-3.5 text-[#C09A18]" />
              <span>Технічна перерва: {totalBuffer} хв</span>
            </div>
          )}

          {service.capacityMax != null && service.capacityMax > 0 && (
            <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5F5F7] text-[#1A1A1E] border border-[#1A1A1E]/10">
              <Users className="w-3.5 h-3.5 text-[#C09A18]" />
              <span>До {service.capacityMax} осіб</span>
            </div>
          )}

            {linkedAsset && (
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-stone-100 text-[#1A1A1E] border border-[#1A1A1E]/15">
                <Layers className="w-3.5 h-3.5 text-[#C09A18]" />
                <span>Спільний ресурс: {linkedAsset.name}</span>
              </div>
            )}
        </div>

        {/* Expandable Options / Addons */}
        <div className="mt-auto pt-3 border-t border-[#1A1A1E]/10">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={onToggleExpand}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1A1A1E] hover:text-[#C09A18] transition-colors cursor-pointer"
            >
              <PackagePlus className="w-4 h-4 text-[#C09A18]" />
              <span>Додатки та опції ({options.length})</span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5 text-stone-400 ml-0.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-stone-400 ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onAddOption}
              className="text-xs text-[#C09A18] hover:text-[#A88512] font-semibold inline-flex items-center gap-1 p-1 hover:bg-[#ECECEE] rounded-md transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Додати</span>
            </button>
          </div>

          {isExpanded && (
            <div className="mt-3 space-y-2 pt-2 border-t border-[#1A1A1E]/10 animate-in fade-in-50 duration-200">
              {options.length === 0 ? (
                <div className="text-center py-4 bg-[#F5F5F7] rounded-xl border border-dashed border-[#1A1A1E]/15">
                  <p className="text-xs text-stone-500">Немає додатків (трави, віники, набори)</p>
                  <button
                    type="button"
                    onClick={onAddOption}
                    className="mt-2 text-xs font-bold text-[#C09A18] hover:underline cursor-pointer"
                  >
                    + Додати опцію
                  </button>
                </div>
              ) : (
                options.map((opt) => (
                  <div
                    key={opt.id}
                    className="group/opt flex items-center justify-between p-2.5 rounded-xl bg-[#F5F5F7] hover:bg-[#ECECEE] border border-[#1A1A1E]/10 transition-colors text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-[#1A1A1E] truncate">
                          {opt.name}
                        </span>
                        {opt.isRequired && (
                          <span className="text-[10px] uppercase font-bold text-amber-900 bg-amber-100 px-1.5 py-0.5 rounded">
                            Обов&apos;язково
                          </span>
                        )}
                      </div>
                      {opt.description && (
                        <p className="text-[11px] text-stone-500 truncate mt-0.5">
                          {opt.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-[#1A1A1E] tabular-nums">
                        +{opt.price} ₴
                      </span>

                      <div className="flex items-center gap-0.5 opacity-90 group-hover/opt:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => onEditOption(opt)}
                          className="p-1 rounded text-stone-400 hover:text-[#1A1A1E] hover:bg-white cursor-pointer"
                          title="Редагувати опцію"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteOption(opt.id, opt.name)}
                          className="p-1 rounded text-stone-400 hover:text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Видалити опцію"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}

              <button
                type="button"
                onClick={onAddOption}
                className="w-full py-2 border border-dashed border-[#1A1A1E]/20 rounded-xl text-xs font-semibold text-[#1A1A1E] hover:bg-[#F5F5F7] hover:border-[#C09A18] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#C09A18]" />
                <span>+ Додати опцію (трави, віник, сет)</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
