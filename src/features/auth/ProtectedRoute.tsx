import { useEffect, type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { performTokenRefresh } from '@/api/client';
import { getAccessToken, getRefreshToken } from '@/lib/tokenStorage';
import { useAuthStore } from '@/store/authStore';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isBootstrapping = useAuthStore((s) => s.isBootstrapping);
  const setBootstrapping = useAuthStore((s) => s.setBootstrapping);
  const updateAccessToken = useAuthStore((s) => s.updateAccessToken);
  const clearSession = useAuthStore((s) => s.clearSession);

  useEffect(() => {
    let active = true;
    const bootstrap = async () => {
      const currentToken = getAccessToken();
      if (currentToken) {
        if (!isAuthenticated) {
          updateAccessToken(currentToken);
        }
        if (active) setBootstrapping(false);
        return;
      }

      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        if (active) {
          clearSession();
        }
        return;
      }

      try {
        await performTokenRefresh();
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setBootstrapping(false);
      }
    };

    void bootstrap();
    return () => {
      active = false;
    };
  }, [clearSession, setBootstrapping, updateAccessToken, isAuthenticated]);

  const hasToken = Boolean(getAccessToken());

  if (isBootstrapping && !hasToken) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex h-14 w-14 animate-pulse items-center justify-center rounded-2xl bg-olive-600 shadow-soft">
          <img src="/favicon.svg" alt="Olive" className="h-10 w-10 rounded-lg" />
        </div>
        <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
          Restoring secure session…
        </p>
      </div>
    );
  }

  if (!isAuthenticated && !hasToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
