import { useQueryClient } from '@tanstack/react-query';
import { Lock, LogOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { logoutRequest } from '@/api/modules/auth';
import { getRefreshToken, hashSecret } from '@/lib/tokenStorage';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';

const BACKGROUND_LOCK_MS = 60_000; // 1 minute

export function AppLockOverlay() {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const appLockEnabled = useAuthStore((s) => s.appLockEnabled);
  const pinHash = useAuthStore((s) => s.pinHash);
  const isLocked = useAuthStore((s) => s.isLocked);
  const setLocked = useAuthStore((s) => s.setLocked);
  const markBackgrounded = useAuthStore((s) => s.markBackgrounded);
  const touchActivity = useAuthStore((s) => s.touchActivity);
  const clearSession = useAuthStore((s) => s.clearSession);

  const setAppHidden = useUIStore((s) => s.setAppHidden);

  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  // Track visibilitychange for number blurring & >1 min background lock
  useEffect(() => {
    if (!isAuthenticated) return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setAppHidden(true);
        markBackgrounded();
      } else {
        setAppHidden(false);
        const state = useAuthStore.getState();
        if (
          state.appLockEnabled &&
          state.pinHash &&
          state.backgroundedAt &&
          Date.now() - state.backgroundedAt > BACKGROUND_LOCK_MS
        ) {
          state.setLocked(true);
        }
        state.touchActivity();
      }
    };

    const handleBlur = () => setAppHidden(true);
    const handleFocus = () => setAppHidden(false);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAuthenticated, markBackgrounded, setAppHidden]);

  // Foreground inactivity auto-logout (default 15 minutes)
  useEffect(() => {
    if (!isAuthenticated) return;

    const onActivity = () => touchActivity();
    const events = ['pointerdown', 'keydown', 'scroll'] as const;
    events.forEach((ev) => window.addEventListener(ev, onActivity, { passive: true }));

    const interval = window.setInterval(() => {
      if (document.hidden) return;
      const state = useAuthStore.getState();
      const timeoutMs = state.inactivityTimeoutMinutes * 60_000;
      if (timeoutMs > 0 && Date.now() - state.lastActivityAt > timeoutMs) {
        const refresh = getRefreshToken();
        void logoutRequest(refresh);
        queryClient.clear();
        clearSession();
      }
    }, 30_000);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onActivity));
      window.clearInterval(interval);
    };
  }, [isAuthenticated, touchActivity, clearSession, queryClient]);

  if (!isAuthenticated || !appLockEnabled || !pinHash || !isLocked) {
    return null;
  }

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!pin.trim()) {
      setError('Enter your device PIN');
      return;
    }
    setVerifying(true);
    try {
      const hashed = await hashSecret(pin.trim());
      if (hashed === pinHash) {
        setPin('');
        setLocked(false);
        touchActivity();
      } else {
        setError('Incorrect PIN. Please try again.');
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleSignOut = async () => {
    const refresh = getRefreshToken();
    await logoutRequest(refresh);
    queryClient.clear();
    clearSession();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="App Locked"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 px-6 backdrop-blur-md"
    >
      <div className="w-full max-w-[360px] rounded-2xl border border-slate-800 bg-slate-900 p-6 text-center text-white shadow-2xl">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-olive-600/20 text-olive-400">
          <Lock className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-lg font-bold">Olive Owner Locked</h2>
        <p className="mt-1 text-xs text-slate-400">
          Enter your security PIN to view financial reports
        </p>

        <form onSubmit={handleUnlock} className="mt-5 space-y-3">
          <input
            type="password"
            inputMode="numeric"
            maxLength={8}
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="••••"
            autoFocus
            aria-label="Security PIN"
            className="min-h-[48px] w-full rounded-xl border border-slate-700 bg-slate-950 px-4 text-center text-lg font-bold tracking-[0.4em] text-white focus:border-olive-500 focus:outline-none"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={verifying}
            className="tap-press min-h-[48px] w-full rounded-xl bg-olive-600 text-sm font-semibold text-white hover:bg-olive-500 disabled:opacity-60"
          >
            {verifying ? 'Unlocking…' : 'Unlock'}
          </button>
        </form>

        <button
          type="button"
          onClick={handleSignOut}
          className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-white"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out and switch account
        </button>
      </div>
    </div>
  );
}
