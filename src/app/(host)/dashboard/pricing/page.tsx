'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus,
  Edit2,
  Trash2,
  Calendar,
  Percent,
  Tag,
  ChevronRight,
  Info,
} from 'lucide-react';
import { toast } from 'sonner';

import { adminApi } from '@/lib/api/admin';
import { useHostLocation } from '@/hooks/useHostLocation';
import {
  PricingTemplate,
  SeasonalRate,
  DiscountRule,
} from '@/lib/types';

import {
  PricingTemplateModal,
  SeasonalRateModal,
  DiscountRuleModal,
} from '@/components/modals/PricingModals';
import { Button } from '@/components/ui/button';

export default function PricingDashboardPage() {
  const queryClient = useQueryClient();
  const { activeLocationId, locations, isLoading: isLocationLoading } = useHostLocation();
  const activeLocation = locations.find((l) => l.id === activeLocationId);

  // Modal States
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [isSeasonalModalOpen, setIsSeasonalModalOpen] = useState(false);
  const [isDiscountModalOpen, setIsDiscountModalOpen] = useState(false);

  const [editingTemplate, setEditingTemplate] = useState<PricingTemplate | null>(null);
  const [editingSeasonal, setEditingSeasonal] = useState<SeasonalRate | null>(null);
  const [editingDiscount, setEditingDiscount] = useState<DiscountRule | null>(null);

  // --- Data Fetching ---

  const { data: accommodations = [] } = useQuery({
    queryKey: ['host-accommodations', activeLocationId],
    queryFn: async () => {
      if (!activeLocationId) return [];
      try {
        return await adminApi.getAccommodations(activeLocationId);
      } catch {
        return [];
      }
    },
    enabled: !!activeLocationId,
  });

  const { data: services = [] } = useQuery({
    queryKey: ['host-services', activeLocationId],
    queryFn: async () => {
      if (!activeLocationId) return [];
      try {
        return await adminApi.getServices(activeLocationId);
      } catch {
        return [];
      }
    },
    enabled: !!activeLocationId,
  });

  const { data: templates = [], isLoading: isTemplatesLoading } = useQuery({
    queryKey: ['pricing-templates', activeLocationId],
    queryFn: async () => {
      if (!activeLocationId) return [];
      try {
        return await adminApi.getPricingTemplates(activeLocationId);
      } catch {
        return [];
      }
    },
    enabled: !!activeLocationId,
  });

  const { data: seasonalRates = [] } = useQuery({
    queryKey: ['seasonal-rates', activeLocationId],
    queryFn: async () => {
      if (!activeLocationId) return [];
      try {
        return await adminApi.getSeasonalRates(activeLocationId);
      } catch {
        return [];
      }
    },
    enabled: !!activeLocationId,
  });

  const { data: discountRules = [] } = useQuery({
    queryKey: ['discount-rules', activeLocationId],
    queryFn: async () => {
      if (!activeLocationId) return [];
      try {
        return await adminApi.getDiscountRules(activeLocationId);
      } catch {
        return [];
      }
    },
    enabled: !!activeLocationId,
  });

  // --- Mutations ---

  const deleteTemplateMutation = useMutation({
    mutationFn: (id: string) => adminApi.deletePricingTemplate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pricing-templates'] });
      toast.success('Шаблон видалено');
    },
    onError: () => toast.error('Помилка при видаленні шаблону'),
  });

  const deleteSeasonalMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteSeasonalRate(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seasonal-rates'] });
      toast.success('Сезонний тариф видалено');
    },
    onError: () => toast.error('Помилка при видаленні тарифу'),
  });

  const deleteDiscountMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteDiscountRule(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['discount-rules'] });
      toast.success('Правило знижки видалено');
    },
    onError: () => toast.error('Помилка при видаленні правила'),
  });

  if (isLocationLoading || isTemplatesLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#C09A18]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1A1A1E]/10 pb-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#C09A18]">
            {activeLocation?.name ? `Тарифна політика • ${activeLocation.name}` : 'Тарифна політика'}
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1A1E] mt-1">
            Тарифи, сезони та знижки
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Керуйте базовою вартістю доби, святковими періодами для окремих помешкань та послуг, і знижками за тривалість
          </p>
        </div>
      </header>

      {/* SECTION A: Pricing Templates */}
      <section className="bg-white rounded-2xl border border-[#1A1A1E]/10 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-[#1A1A1E]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#1A1A1E] text-[#C09A18] rounded-xl">
              <Tag size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#1A1A1E]">Шаблони базових тарифів</h2>
              <p className="text-xs text-stone-500">Базова вартість проживання або сеансу та доплата за додаткових гостей</p>
            </div>
          </div>
          <Button
            onClick={() => {
              setEditingTemplate(null);
              setIsTemplateModalOpen(true);
            }}
            variant="ochre"
            className="rounded-xl"
          >
            <Plus size={16} />
            <span>Створити шаблон</span>
          </Button>
        </div>

        {templates.length === 0 ? (
          <div className="text-center py-12 px-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F5F5F7] flex items-center justify-center mx-auto mb-3 text-stone-400">
              <Tag size={22} />
            </div>
            <h3 className="text-sm font-bold text-[#1A1A1E]">Шаблони тарифів ще не створені</h3>
            <p className="text-xs text-stone-500 max-w-md mx-auto mt-1 mb-4">
              Створіть шаблони тарифів для швидкого застосування стандартних цін буднів та вихідних до помешкань або послуг вашої локації.
            </p>
            <Button
              onClick={() => {
                setEditingTemplate(null);
                setIsTemplateModalOpen(true);
              }}
              variant="ochre"
              className="rounded-xl"
            >
              <Plus size={15} />
              <span>Створити перший шаблон</span>
            </Button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F5F5F7] text-stone-600 font-bold uppercase tracking-wider border-b border-[#1A1A1E]/10">
                  <th className="px-6 py-3.5 font-bold">Назва шаблону</th>
                  <th className="px-6 py-3.5 font-bold">Будні (Пн–Чт)</th>
                  <th className="px-6 py-3.5 font-bold">Вихідні (Пт–Нд)</th>
                  <th className="px-6 py-3.5 font-bold">Включено гостей</th>
                  <th className="px-6 py-3.5 font-bold">Доплата за особу</th>
                  <th className="px-6 py-3.5 font-bold text-right">Дії</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1A1A1E]/10">
                {templates.map((template) => (
                  <tr key={template.id} className="hover:bg-[#F5F5F7]/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-[#1A1A1E] text-sm">{template.name}</td>
                    <td className="px-6 py-4 tabular-nums text-stone-700 font-semibold text-sm">
                      {template.pricePerNight} ₴
                    </td>
                    <td className="px-6 py-4 tabular-nums font-extrabold text-[#C09A18] text-sm">
                      {template.weekendPrice || template.pricePerNight} ₴
                    </td>
                    <td className="px-6 py-4 text-stone-600 font-medium">
                      до {template.capacityIncluded ?? 2} осіб
                    </td>
                    <td className="px-6 py-4 tabular-nums text-stone-600 font-medium">
                      +{template.extraGuestFee ?? 500} ₴
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setEditingTemplate(template);
                            setIsTemplateModalOpen(true);
                          }}
                          className="p-2 text-stone-500 hover:text-[#1A1A1E] hover:bg-[#ECECEE] rounded-lg transition-colors cursor-pointer"
                          title="Редагувати"
                        >
                          <Edit2 size={15} />
                        </button>
                        <button
                          onClick={() => deleteTemplateMutation.mutate(template.id)}
                          className="p-2 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                          title="Видалити"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* SECTION B: Seasonal Rates */}
        <section className="bg-white rounded-2xl border border-[#1A1A1E]/10 shadow-xs flex flex-col">
          <div className="p-6 border-b border-[#1A1A1E]/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-[#1A1A1E] text-[#C09A18] rounded-xl">
                <Calendar size={18} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#1A1A1E]">Сезонні та святкові тарифи</h2>
                <p className="text-xs text-stone-500">Для окремого помешкання, послуги або всього комплексу</p>
              </div>
            </div>
            <Button
              onClick={() => {
                setEditingSeasonal(null);
                setIsSeasonalModalOpen(true);
              }}
              variant="outline"
              size="sm"
              className="rounded-xl border-[#1A1A1E]/15 gap-1.5"
            >
              <Plus size={15} className="text-[#C09A18]" />
              <span>Додати</span>
            </Button>
          </div>
          <div className="p-6 space-y-3 flex-1">
            {seasonalRates.length === 0 ? (
              <div className="text-center py-8 text-sm text-stone-400">
                Немає активних сезонних тарифів. Натисніть «Додати», щоб встановити ціну на свята чи високий сезон.
              </div>
            ) : (
              seasonalRates.map((rate: any) => (
                <div
                  key={rate.id}
                  className="flex items-center justify-between p-4 rounded-xl border border-[#1A1A1E]/10 bg-[#F5F5F7] group"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-sm text-[#1A1A1E]">{rate.name}</div>
                    <div className="text-xs text-stone-500 flex items-center gap-1 tabular-nums">
                      {new Date(rate.startDate).toLocaleDateString('uk-UA')}
                      <ChevronRight size={12} className="text-[#C09A18]" />
                      {new Date(rate.endDate).toLocaleDateString('uk-UA')}
                    </div>
                    <div className="text-xs font-semibold text-[#C09A18]">
                      {rate.accommodation?.name ||
                        rate.service?.name ||
                        rate.template?.name ||
                        'Усі помешкання комплексу'}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-sm font-bold text-[#1A1A1E] tabular-nums">
                        {rate.pricePerNight} ₴ / доба
                      </div>
                      {rate.weekendPrice && rate.weekendPrice !== rate.pricePerNight && (
                        <div className="text-[11px] text-stone-500 tabular-nums">
                          Вихідні: {rate.weekendPrice} ₴
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => deleteSeasonalMutation.mutate(rate.id)}
                      className="p-2 text-stone-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-all cursor-pointer"
                      title="Видалити сезонний тариф"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        {/* SECTION C: Discount Rules */}
        <section className="bg-white rounded-2xl border border-[#1A1A1E]/10 shadow-xs flex flex-col">
          <div className="p-6 border-b border-[#1A1A1E]/10 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-[#1A1A1E] text-[#C09A18] rounded-xl">
                <Percent size={18} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#1A1A1E]">Правила автоматичних знижок</h2>
                <p className="text-xs text-stone-500">За тривале проживання або раннє бронювання</p>
              </div>
            </div>
            <Button
              onClick={() => {
                setEditingDiscount(null);
                setIsDiscountModalOpen(true);
              }}
              variant="outline"
              size="sm"
              className="rounded-xl border-[#1A1A1E]/15 gap-1.5"
            >
              <Plus size={15} className="text-[#C09A18]" />
              <span>Додати</span>
            </Button>
          </div>
          <div className="p-6 space-y-3 flex-1">
            {discountRules.length === 0 ? (
              <div className="text-center py-8 text-sm text-stone-400">
                Правила знижок не налаштовані.
              </div>
            ) : (
              discountRules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between p-4 rounded-xl border border-[#1A1A1E]/10 bg-[#F5F5F7] group"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-sm text-[#1A1A1E]">{rule.name}</div>
                    <div className="text-xs text-stone-500">
                      Умова:{' '}
                      <span className="font-semibold text-stone-700">
                        {rule.type === 'EARLY_BIRD'
                          ? `за ${rule.thresholdValue} дн. до заїзду`
                          : rule.type === 'LAST_MINUTE'
                          ? `гаряча бронь за ${rule.thresholdValue} дн.`
                          : `від ${rule.thresholdValue} ночей`}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-base font-extrabold text-[#C09A18] tabular-nums">
                        -{rule.discountPercent}%
                      </div>
                      <div className="text-[10px] text-stone-400 uppercase font-bold">від вартості</div>
                    </div>
                    <button
                      onClick={() => deleteDiscountMutation.mutate(rule.id)}
                      className="p-2 text-stone-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-all cursor-pointer"
                      title="Видалити правило"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="p-4 bg-[#F5F5F7] border-t border-[#1A1A1E]/10 rounded-b-2xl">
            <div className="flex gap-2 text-xs text-stone-500">
              <Info size={14} className="shrink-0 mt-0.5 text-[#C09A18]" />
              <p>
                Знижки автоматично враховуються під час розрахунку вартості в календарі та на чекауті.
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Modals */}
      {isTemplateModalOpen && (
        <PricingTemplateModal
          isOpen={isTemplateModalOpen}
          onClose={() => setIsTemplateModalOpen(false)}
          locationId={activeLocationId}
          initialData={editingTemplate || undefined}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['pricing-templates'] });
          }}
        />
      )}

      {isSeasonalModalOpen && (
        <SeasonalRateModal
          isOpen={isSeasonalModalOpen}
          onClose={() => setIsSeasonalModalOpen(false)}
          locationId={activeLocationId}
          accommodations={accommodations}
          templates={templates}
          services={services}
          initialData={editingSeasonal || undefined}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['seasonal-rates'] });
          }}
        />
      )}

      {isDiscountModalOpen && (
        <DiscountRuleModal
          isOpen={isDiscountModalOpen}
          onClose={() => setIsDiscountModalOpen(false)}
          locationId={activeLocationId}
          accommodations={accommodations}
          initialData={editingDiscount || undefined}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['discount-rules'] });
          }}
        />
      )}
    </div>
  );
}
