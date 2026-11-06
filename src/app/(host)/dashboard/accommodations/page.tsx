'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Copy,
  Users, 
  Home, 
  Tag, 
  Box, 
  Link as LinkIcon, 
  Maximize2, 
  BedDouble,
  Clock
} from 'lucide-react';
import { toast } from 'sonner';

import { adminApi } from '@/lib/api/admin';
import { useHostLocation } from '@/hooks/useHostLocation';
import { Accommodation } from '@/lib/types';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

import { AccommodationFormModal } from '@/components/modals/AccommodationFormModal';
import { LinkServiceToAccommodationModal } from '@/components/modals/LinkServiceToAccommodationModal';
import { DeleteConfirmModal } from '@/components/modals/DeleteConfirmModal';

export default function AccommodationsPage() {
  const queryClient = useQueryClient();
  const { activeLocationId, isLoading: isLocationLoading } = useHostLocation();

  // Modals State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedAccommodation, setSelectedAccommodation] = useState<Accommodation | null>(null);

  // 1. Fetch Accommodations
  const { data: accommodations = [], isLoading: isAccLoading } = useQuery({
    queryKey: ['admin-accommodations', activeLocationId],
    queryFn: () => adminApi.getAccommodations(activeLocationId),
    enabled: !!activeLocationId,
  });

  // 2. Fetch Pricing Templates
  const { data: pricingTemplates = [] } = useQuery({
    queryKey: ['admin-pricing-templates', activeLocationId],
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

  // 3. Fetch Shared Assets
  const { data: sharedAssets = [] } = useQuery({
    queryKey: ['admin-shared-assets', activeLocationId],
    queryFn: async () => {
      if (!activeLocationId) return [];
      try {
        return await adminApi.getSharedAssets(activeLocationId);
      } catch {
        return [];
      }
    },
    enabled: !!activeLocationId,
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteAccommodation(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-accommodations'] });
      toast.success('Будиночок видалено');
      setIsDeleteModalOpen(false);
    },
    onError: () => {
      toast.error('Помилка при видаленні');
    }
  });

  const handleEdit = (acc: Accommodation) => {
    setIsDuplicate(false);
    setSelectedAccommodation(acc);
    setIsFormOpen(true);
  };

  const handleDuplicate = (acc: Accommodation) => {
    setSelectedAccommodation(acc);
    setIsDuplicate(true);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setIsDuplicate(false);
    setSelectedAccommodation(null);
    setIsFormOpen(true);
  };

  const handleLinkService = (acc: Accommodation) => {
    setSelectedAccommodation(acc);
    setIsLinkModalOpen(true);
  };

  const handleDeleteClick = (acc: Accommodation) => {
    setSelectedAccommodation(acc);
    setIsDeleteModalOpen(true);
  };

  const activeAccommodation =
    accommodations.find((a) => a.id === selectedAccommodation?.id) ||
    selectedAccommodation;

  if (isLocationLoading || isAccLoading) {
    return (
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="flex justify-between items-center">
          <div className="animate-pulse bg-[#ECECEE] h-10 w-48 rounded-xl" />
          <div className="animate-pulse bg-[#ECECEE] h-10 w-32 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse bg-white border border-[#1A1A1E]/10 h-[400px] w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!activeLocationId && !isLocationLoading) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <div className="bg-[#1A1A1E] text-[#C09A18] rounded-3xl p-5 w-16 h-16 mx-auto flex items-center justify-center shadow-lg">
          <Home className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-[#1A1A1E]">Створіть свій перший комплекс</h2>
        <p className="text-sm text-stone-600 leading-relaxed">
          Щоб додавати котеджі, куполи та налаштовувати ціни, спочатку створіть та збережіть вашу першу локацію.
        </p>
        <div className="pt-2">
          <Button asChild variant="ochre" className="rounded-xl font-bold h-11">
            <Link href="/dashboard/location">
              <span>Створити комплекс відпочинку →</span>
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-5 border-b border-[#1A1A1E]/10">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1A1E] flex items-center gap-2.5">
            <span>Проживання та номери</span>
            <Badge variant="secondary" className="rounded-md px-2 py-0.5 text-xs font-bold bg-[#ECECEE] text-[#1A1A1E]">
              {accommodations.length}
            </Badge>
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Керуйте житловими одиницями вашого комплексу (котеджі, будиночки, шале, номери)
          </p>
        </div>
        <Button onClick={handleCreate} variant="ochre" className="gap-2 rounded-xl shadow-xs">
          <Plus className="w-4 h-4" />
          <span>Додати помешкання</span>
        </Button>
      </div>

      {accommodations.length === 0 ? (
        <Card className="border-2 border-dashed border-[#1A1A1E]/15 py-12 flex flex-col items-center justify-center text-center bg-white rounded-2xl shadow-xs">
          <div className="bg-[#1A1A1E] text-[#C09A18] rounded-2xl p-4 mb-4">
            <Home className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[#1A1A1E]">Ще немає доданого житла</h3>
          <p className="text-sm text-stone-600 max-w-xs mx-auto mb-6 mt-1">
            Додайте своє перше помешкання (котедж, будиночок, шале чи номер), щоб почати приймати бронювання.
          </p>
          <Button onClick={handleCreate} variant="ochre" className="rounded-xl">
            Створити перше помешкання
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {accommodations.map((acc) => {
            const template = pricingTemplates.find(t => t.id === acc.pricingTemplateId);
            const asset = sharedAssets.find(a => a.id === acc.sharedAssetId);

            return (
              <Card key={acc.id} className="overflow-hidden flex flex-col group rounded-2xl border border-[#1A1A1E]/10 bg-white shadow-xs hover:border-[#C09A18] hover:shadow-sm transition-all">
                <div className="relative aspect-video overflow-hidden bg-stone-100">
                  {acc.images?.[0] ? (
                    <img 
                      src={acc.images[0]} 
                      alt={acc.name} 
                      className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-400">
                      <Home className="w-12 h-12 opacity-30" />
                    </div>
                  )}
                  {!acc.isActive && (
                    <div className="absolute inset-0 bg-[#1A1A1E]/70 backdrop-blur-xs flex items-center justify-center">
                      <Badge variant="destructive" className="uppercase tracking-wider font-bold">Неактивний</Badge>
                    </div>
                  )}
                </div>

                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start gap-2">
                    <CardTitle className="text-lg font-bold text-[#1A1A1E] line-clamp-1">{acc.name}</CardTitle>
                    <div className="flex gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-stone-500 hover:text-[#1A1A1E] hover:bg-[#ECECEE] cursor-pointer"
                        onClick={() => handleDuplicate(acc)}
                        title="Копіювати помешкання з усіма налаштуваннями"
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-stone-500 hover:text-[#1A1A1E] hover:bg-[#ECECEE]" onClick={() => handleEdit(acc)} title="Редагувати">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-stone-500 hover:text-red-600 hover:bg-red-50" onClick={() => handleDeleteClick(acc)} title="Видалити">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-stone-500 line-clamp-2 min-h-[36px]">
                    {acc.description || 'Опис відсутній'}
                  </p>
                </CardHeader>

                <CardContent className="space-y-4 flex-grow">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex items-center gap-1.5 text-stone-600">
                      <Users className="w-3.5 h-3.5 text-[#C09A18]" />
                      <span>До {acc.capacityMax} гостей</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-stone-600">
                      <Maximize2 className="w-3.5 h-3.5 text-[#C09A18]" />
                      <span>{acc.area ? `${acc.area} м²` : '—'}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-stone-600">
                      <BedDouble className="w-3.5 h-3.5 text-[#C09A18]" />
                      <span>{acc.bedrooms === 1 ? '1 спальня' : (acc.bedrooms && acc.bedrooms <= 4 ? `${acc.bedrooms} спальні` : `${acc.bedrooms || 1} спалень`)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-stone-600">
                      <Clock className="w-3.5 h-3.5 text-[#C09A18]" />
                      <span>{acc.minNights === 1 ? 'Мін. 1 ніч' : (acc.minNights && acc.minNights <= 4 ? `Мін. ${acc.minNights} ночі` : `Мін. ${acc.minNights || 1} ночей`)}</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#1A1A1E]/10 space-y-2">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-2xl font-extrabold text-[#1A1A1E] tabular-nums">
                        {acc.pricePerNight.toLocaleString()} ₴
                      </span>
                      <span className="text-xs text-stone-500 font-medium">/ніч</span>
                    </div>
                    
                    <div className="flex flex-wrap gap-1.5">
                      {template && (
                        <Badge variant="outline" title="Використовується шаблон цін" className="gap-1 bg-blue-50 text-blue-900 border-blue-200 text-[10px]">
                          <Tag className="w-3 h-3 text-blue-700" />
                          <span>{template.name}</span>
                        </Badge>
                      )}
                      {asset && (
                        <Badge variant="outline" title="Прив'язано до фізичного ресурсу" className="gap-1 bg-amber-50 text-amber-900 border-amber-300 text-[10px]">
                          <Box className="w-3 h-3 text-[#C09A18]" />
                          <span>{asset.name}</span>
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#1A1A1E]/10">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold uppercase text-stone-500 tracking-wider">
                        Додаткові послуги
                      </span>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="h-6 text-[10px] gap-1 px-2 text-[#C09A18] hover:text-[#A88512] hover:bg-[#ECECEE]"
                        onClick={() => handleLinkService(acc)}
                      >
                        <LinkIcon className="w-3 h-3" />
                        <span>Прив'язати</span>
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {acc.services && acc.services.length > 0 ? (
                        acc.services.map((link) => (
                          <Badge 
                            key={link.id} 
                            variant="secondary" 
                            className="text-[10px] font-medium py-0.5 px-2 bg-[#F5F5F7] text-[#1A1A1E] border border-[#1A1A1E]/10"
                          >
                            {link.service?.name}: {link.isFreeWithStay ? 'Безкоштовно' : `${link.specialPrice ?? link.service?.price ?? (link.service as any)?.basePrice ?? 0} ₴`}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-xs text-stone-400 italic">Немає прив'язаних послуг</span>
                      )}
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="pt-0">
                  <Button 
                    variant="outline" 
                    className="w-full rounded-xl border-[#1A1A1E]/15 hover:bg-[#F5F5F7]" 
                    onClick={() => handleEdit(acc)}
                  >
                    Редагувати деталі
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {isFormOpen && (
        <AccommodationFormModal
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          locationId={activeLocationId}
          accommodation={activeAccommodation}
          isDuplicate={isDuplicate}
          pricingTemplates={pricingTemplates}
          sharedAssets={sharedAssets}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['admin-accommodations'] });
          }}
        />
      )}

      {isLinkModalOpen && activeAccommodation && (
        <LinkServiceToAccommodationModal
          isOpen={isLinkModalOpen}
          onClose={() => setIsLinkModalOpen(false)}
          accommodation={activeAccommodation}
          accommodationId={activeAccommodation.id}
          locationId={activeLocationId}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['admin-accommodations'] });
          }}
        />
      )}

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => {
          if (activeAccommodation) {
            deleteMutation.mutate(activeAccommodation.id);
          }
        }}
        title="Видалити помешкання?"
        description={`Ви впевнені, що хочете видалити "${activeAccommodation?.name}"? Цю дію неможливо скасувати.`}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
