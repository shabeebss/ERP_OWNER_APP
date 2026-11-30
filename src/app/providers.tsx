import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { AppLockOverlay } from '@/features/auth/AppLockOverlay';
import { useThemeSync } from '@/hooks/useThemeSync';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 2 * 60 * 1000,
      gcTime: 15 * 60 * 1000,
      refetchOnWindowFocus: true,
    },
  },
});

function ThemeAndSecurityWatcher() {
  useThemeSync();
  return <AppLockOverlay />;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeAndSecurityWatcher />
      {children}
    </QueryClientProvider>
  );
}
