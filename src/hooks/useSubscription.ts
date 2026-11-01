import { useQuery } from '@tanstack/react-query';
import { subscriptionsApi } from '@/lib/api/subscriptions';
import { useAuthStore } from '@/stores/authStore';

export function useSubscription() {
  const { isAuthenticated } = useAuthStore();

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['my-subscription'],
    queryFn: () => subscriptionsApi.getMySubscription(),
    enabled: isAuthenticated,
    staleTime: 1000 * 60 * 5, // 5 min
  });

  const tier = data?.tier || 'FREE';
  const isExpired = data?.isExpired || false;
  const daysRemaining = data?.daysRemaining || 0;
  const plan = data?.plan;

  // Ліміти та перевірки прав:
  // FREE: макс 1 житло, без власного Monobank, без погодинних чанів
  // STANDARD: до 5 жител, власний Monobank, чани
  // EXTENDED: необмежено
  const canAddAccommodation = (currentCount: number): boolean => {
    if (tier === 'EXTENDED') return true;
    if (tier === 'STANDARD') return currentCount < 5;
    return currentCount < 1;
  };

  const canUseMonobankAcquiring = (): boolean => {
    return tier === 'STANDARD' || tier === 'EXTENDED';
  };

  const canOfferHourlyServices = (): boolean => {
    return tier === 'STANDARD' || tier === 'EXTENDED';
  };

  return {
    subscription: data,
    tier,
    isExpired,
    daysRemaining,
    expiresAt: data?.expiresAt || null,
    plan,
    isLoading,
    refetch,
    canAddAccommodation,
    canUseMonobankAcquiring,
    canOfferHourlyServices,
  };
}
