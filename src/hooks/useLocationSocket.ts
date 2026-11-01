import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { getSocket, joinLocationRoom, leaveLocationRoom } from '@/lib/socket';

interface UseLocationSocketOptions {
  locationId?: string;
  onSlotHold?: (data: { orderId: string; holdUntil: string }) => void;
  onSlotRelease?: (data: { orderId: string }) => void;
  onSlotBooked?: (data: { orderId: string }) => void;
}

export function useLocationSocket({
  locationId,
  onSlotHold,
  onSlotRelease,
  onSlotBooked,
}: UseLocationSocketOptions) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!locationId) return;

    const socket = getSocket();
    joinLocationRoom(locationId);

    const handleHold = (data: { orderId: string; holdUntil: string }) => {
      // Оновити кеш доступності
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['service-slots'] });
      onSlotHold?.(data);
    };

    const handleRelease = (data: { orderId: string }) => {
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['service-slots'] });
      onSlotRelease?.(data);
    };

    const handleBooked = (data: { orderId: string }) => {
      queryClient.invalidateQueries({ queryKey: ['calendar'] });
      queryClient.invalidateQueries({ queryKey: ['service-slots'] });
      onSlotBooked?.(data);
    };

    socket.on('slot:hold', handleHold);
    socket.on('slot:release', handleRelease);
    socket.on('slot:booked', handleBooked);

    return () => {
      leaveLocationRoom(locationId);
      socket.off('slot:hold', handleHold);
      socket.off('slot:release', handleRelease);
      socket.off('slot:booked', handleBooked);
    };
  }, [locationId, queryClient, onSlotHold, onSlotRelease, onSlotBooked]);
}
