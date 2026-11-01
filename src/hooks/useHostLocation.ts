import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '@/lib/api/admin';
import { useAuthStore } from '@/stores/authStore';
import { useHostLocationStore } from '@/stores/hostLocationStore';
import { Location } from '@/lib/types';

export function useHostLocation() {
  const { isAuthenticated } = useAuthStore();
  const { activeLocationId, setActiveLocationId } = useHostLocationStore();

  useEffect(() => {
    if (typeof window !== 'undefined' && !activeLocationId) {
      const saved = localStorage.getItem('glampick_active_location_id');
      if (saved && saved !== 'demo-carpathian-relax') {
        setActiveLocationId(saved);
      }
    }
  }, [activeLocationId, setActiveLocationId]);

  const {
    data: locations = [],
    isLoading,
    refetch,
  } = useQuery<Location[]>({
    queryKey: ['host-locations'],
    queryFn: async () => {
      try {
        const res = await adminApi.getMyLocations();
        return Array.isArray(res) ? res : [];
      } catch {
        return [];
      }
    },
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 2,
  });

  useEffect(() => {
    if (isLoading) return; // Не перезаписувати активну локацію, доки триває мережевий запит

    if (!locations || locations.length === 0) {
      if (activeLocationId) {
        setActiveLocationId(null as any);
      }
      return;
    }

    const exists = locations.some((l) => l.id === activeLocationId);
    if (!activeLocationId || !exists) {
      const saved = typeof window !== 'undefined' ? localStorage.getItem('glampick_active_location_id') : null;
      const savedExists = saved && locations.some((l) => l.id === saved);
      setActiveLocationId(savedExists ? (saved as string) : locations[0].id);
    }
  }, [locations, isLoading, activeLocationId, setActiveLocationId]);

  const activeLocation =
    locations.find((l) => l.id === activeLocationId) ||
    (locations.length > 0 ? locations[0] : null);

  const resolvedLocationId = activeLocation?.id || activeLocationId || '';

  return {
    locations,
    activeLocation,
    location: activeLocation,
    activeLocationId: resolvedLocationId,
    locationId: resolvedLocationId,
    hasLocations: Boolean(locations && locations.length > 0),
    isLoading,
    setActiveLocationId,
    refetchLocations: refetch,
  };
}
