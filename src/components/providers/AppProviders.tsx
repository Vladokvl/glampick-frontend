'use client';

import React, { useEffect } from 'react';
import { QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useAuthStore } from '@/stores/authStore';
import { queryClient } from '@/lib/queryClient';
import { SmoothScrollProvider } from './SmoothScrollProvider';
import { AuthModal } from '@/components/modals/AuthModal';

export function AppProviders({ children }: { children: React.ReactNode }) {
  const { fetchMe } = useAuthStore();

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  return (
    <QueryClientProvider client={queryClient}>
      <SmoothScrollProvider>
        {children}
        <AuthModal />
        <Toaster position="top-right" richColors />
      </SmoothScrollProvider>
    </QueryClientProvider>
  );
}

