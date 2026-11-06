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

  // У рамках тестового режиму або безкоштовного MVP усі обмеження вимкнено
  const isTestMode = process.env.NEXT_PUBLIC_DISABLE_SUBSCRIPTIONS !== 'false';
  const tier = isTestMode ? 'EXTENDED' : (data?.tier || 'FREE');
  const isExpired = isTestMode ? false : (data?.isExpired || false);
  const daysRemaining = isTestMode ? 9999 : (data?.daysRemaining || 0);
  const plan = data?.plan;

  const maxAccommodations = 999;
  const canAddAccommodation = (_currentCount?: number): boolean => true;
  const canUseMonobankAcquiring = true;
  const canOfferHourlyServices = true;

  return {
    subscription: data,
    tier,
    isExpired,
    daysRemaining,
    expiresAt: data?.expiresAt || null,
    plan,
    isLoading,
    refetch,
    maxAccommodations,
    canAddAccommodation,
    canUseMonobankAcquiring,
    canOfferHourlyServices,
  };
}
