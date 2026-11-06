'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, Bath } from 'lucide-react';
import { useHostLocation } from '@/hooks/useHostLocation';
import { adminApi } from '@/lib/api/admin';
import { Service, ServiceOption, SharedAsset } from '@/lib/types';
import { ServiceFormModal } from '@/components/modals/ServiceFormModal';
import { ServiceOptionModal } from '@/components/modals/ServiceOptionModal';
import { DeleteConfirmModal } from '@/components/modals/DeleteConfirmModal';
import { Button } from '@/components/ui/button';
import {
  CATEGORY_TABS,
  CategoryFilter,
  matchesCategory,
} from './components/services.helpers';
import { ServicesCategoryTabs } from './components/ServicesCategoryTabs';
import { ServiceCard } from './components/ServiceCard';

export default function ServicesPage() {
  const queryClient = useQueryClient();
  const {
    activeLocation,
    activeLocationId: locationId,
    refetchLocations,
    isLoading: isLocationLoading,
  } = useHostLocation();

  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('ALL');
  const [expandedServices, setExpandedServices] = useState<Record<string, boolean>>({});

  const [serviceModal, setServiceModal] = useState<{
    isOpen: boolean;
    service: Service | null;
    isDuplicate?: boolean;
  }>({
    isOpen: false,
    service: null,
    isDuplicate: false,
  });

  const [optionModal, setOptionModal] = useState<{
    isOpen: boolean;
    serviceId: string;
    option: ServiceOption | null;
  }>({
    isOpen: false,
    serviceId: '',
    option: null,
  });

  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    type: 'service' | 'option';
    id: string;
    title: string;
  }>({
    isOpen: false,
    type: 'service',
    id: '',
    title: '',
  });

  const { data: services = [], isLoading: isServicesLoading } = useQuery<Service[]>({
    queryKey: ['admin-services', locationId],
    queryFn: async () => {
      if (!locationId) return [];
      try {
        return await adminApi.getServices(locationId);
      } catch (err) {
        console.warn('Failed to load services:', err);
        return [];
      }
    },
    enabled: Boolean(locationId),
    staleTime: 1000 * 60 * 2,
  });

  const { data: sharedAssets = [] } = useQuery<SharedAsset[]>({
    queryKey: ['admin-shared-assets', locationId],
    queryFn: async () => {
      if (!locationId) return [];
      try {
        const assets = await adminApi.getSharedAssets(locationId);
        return Array.isArray(assets) ? assets : [];
      } catch {
        return [];
      }
    },
    enabled: Boolean(locationId),
    staleTime: 1000 * 60 * 5,
  });

  const deleteServiceMutation = useMutation({
    mutationFn: async (id: string) => {
      await adminApi.deleteService(id);
    },
    onSuccess: () => {
      toast.success('Послугу успішно видалено');
      queryClient.invalidateQueries({ queryKey: ['admin-services', locationId] });
      refetchLocations();
      setDeleteModal((prev) => ({ ...prev, isOpen: false }));
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Не вдалося видалити послугу');
    },
  });

  const deleteOptionMutation = useMutation({
    mutationFn: async (optionId: string) => {
      await adminApi.deleteServiceOption(optionId);
    },
    onSuccess: () => {
      toast.success('Опцію успішно видалено');
      queryClient.invalidateQueries({ queryKey: ['admin-services', locationId] });
      setDeleteModal((prev) => ({ ...prev, isOpen: false }));
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || 'Не вдалося видалити опцію');
    },
  });

  const isDeleting = deleteServiceMutation.isPending || deleteOptionMutation.isPending;

  const toggleExpand = (serviceId: string) => {
    setExpandedServices((prev) => ({ ...prev, [serviceId]: !prev[serviceId] }));
  };

  const filteredServices = useMemo(() => {
    return services.filter((srv) => matchesCategory(srv.category, activeCategory));
  }, [services, activeCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      ALL: services.length,
      BATH_VATS: 0,
      SAUNA: 0,
      RESTAURANT: 0,
      ENTERTAINMENT: 0,
      OTHER: 0,
    };
    services.forEach((srv) => {
      CATEGORY_TABS.forEach((tab) => {
        if (tab.key !== 'ALL' && matchesCategory(srv.category, tab.key)) {
          counts[tab.key] += 1;
        }
      });
    });
    return counts;
  }, [services]);

  const handleConfirmDelete = () => {
    if (deleteModal.type === 'service') {
      deleteServiceMutation.mutate(deleteModal.id);
    } else {
      deleteOptionMutation.mutate(deleteModal.id);
    }
  };

  const isLoading = isLocationLoading || isServicesLoading;

  if (!locationId && !isLocationLoading) {
    return (
      <div className="max-w-xl mx-auto py-16 text-center space-y-4">
        <div className="bg-[#1A1A1E] text-[#C09A18] rounded-3xl p-5 w-16 h-16 mx-auto flex items-center justify-center shadow-lg">
          <Bath className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-extrabold text-[#1A1A1E]">Створіть свій перший комплекс</h2>
        <p className="text-sm text-stone-600 leading-relaxed">
          Щоб додавати чани, сауни та релакс-послуги, спочатку створіть та збережіть вашу першу локацію.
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
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-[#1A1A1E]/10">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1A1E]">
            Послуги та СПА
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            {activeLocation?.name
              ? `Керування послугами для локації «${activeLocation.name}»`
              : 'Керуйте додатковими сервісами, саунами, чанами та зонами відпочинку'}
          </p>
        </div>

        <Button
          type="button"
          onClick={() => setServiceModal({ isOpen: true, service: null, isDuplicate: false })}
          variant="ochre"
          className="gap-2 rounded-xl shadow-xs"
        >
          <Plus className="w-4 h-4 stroke-[2.5]" />
          <span>Додати послугу</span>
        </Button>
      </div>

      {/* Category Filter Tabs */}
      <ServicesCategoryTabs
        activeCategory={activeCategory}
        categoryCounts={categoryCounts}
        onSelectCategory={setActiveCategory}
      />

      {/* Content Area */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl border border-[#1A1A1E]/10 overflow-hidden p-5 animate-pulse space-y-4"
            >
              <div className="h-44 bg-[#ECECEE] rounded-xl" />
              <div className="h-5 bg-[#ECECEE] rounded w-2/3" />
              <div className="h-4 bg-[#ECECEE] rounded w-1/3" />
              <div className="h-10 bg-[#ECECEE] rounded-xl mt-4" />
            </div>
          ))}
        </div>
      ) : filteredServices.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-[#1A1A1E]/15 p-12 text-center flex flex-col items-center justify-center max-w-lg mx-auto mt-8 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-[#1A1A1E] text-[#C09A18] flex items-center justify-center mb-4">
            <Bath className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-[#1A1A1E]">
            {activeCategory === 'ALL'
              ? 'У вас ще немає доданих послуг'
              : 'У вибраній категорії немає послуг'}
          </h3>
          <p className="text-sm text-stone-500 mt-1 max-w-sm mb-6">
            Створіть послугу (наприклад, карпатський чан на травах або сауну), щоб гості могли бронювати її.
          </p>
          <Button
            onClick={() => setServiceModal({ isOpen: true, service: null, isDuplicate: false })}
            variant="ochre"
            className="rounded-xl"
          >
            Створити першу послугу
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => {
            const linkedAsset = sharedAssets.find((a) => a.id === service.sharedAssetId);
            return (
              <ServiceCard
                key={service.id}
                service={service}
                linkedAsset={linkedAsset}
                isExpanded={Boolean(expandedServices[service.id])}
                onToggleExpand={() => toggleExpand(service.id)}
                onEdit={() => setServiceModal({ isOpen: true, service, isDuplicate: false })}
                onDuplicate={() => setServiceModal({ isOpen: true, service, isDuplicate: true })}
                onDelete={() =>
                  setDeleteModal({
                    isOpen: true,
                    type: 'service',
                    id: service.id,
                    title: `послугу «${service.name}»`,
                  })
                }
                onAddOption={() =>
                  setOptionModal({
                    isOpen: true,
                    serviceId: service.id,
                    option: null,
                  })
                }
                onEditOption={(option) =>
                  setOptionModal({
                    isOpen: true,
                    serviceId: service.id,
                    option,
                  })
                }
                onDeleteOption={(optionId, optionName) =>
                  setDeleteModal({
                    isOpen: true,
                    type: 'option',
                    id: optionId,
                    title: `додаток «${optionName}»`,
                  })
                }
              />
            );
          })}
        </div>
      )}

      {/* Modals */}
      {serviceModal.isOpen && (
        <ServiceFormModal
          isOpen={serviceModal.isOpen}
          onClose={() => setServiceModal((prev) => ({ ...prev, isOpen: false }))}
          service={serviceModal.service}
          isDuplicate={serviceModal.isDuplicate}
          locationId={locationId}
          sharedAssets={sharedAssets}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['admin-services', locationId] });
            refetchLocations();
          }}
        />
      )}

      {optionModal.isOpen && (
        <ServiceOptionModal
          isOpen={optionModal.isOpen}
          onClose={() => setOptionModal((prev) => ({ ...prev, isOpen: false }))}
          serviceId={optionModal.serviceId}
          option={optionModal.option}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['admin-services', locationId] });
          }}
        />
      )}

      <DeleteConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={handleConfirmDelete}
        title={`Видалити ${deleteModal.title}?`}
        description="Цю дію неможливо скасувати. Послуга або опція буде видалена з системи."
        isLoading={isDeleting}
      />
    </div>
  );
}
