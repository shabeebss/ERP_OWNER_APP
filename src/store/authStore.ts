import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  clearAllTokens,
  getStoredRememberMe,
  setAccessToken,
  setRefreshToken,
} from '@/lib/tokenStorage';

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email?: string;
  role: string;
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isBootstrapping: boolean;
  rememberMe: boolean;

  // Security / App lock
  appLockEnabled: boolean;
  pinHash: string | null;
  isLocked: boolean;
  backgroundedAt: number | null;
  lastActivityAt: number;
  inactivityTimeoutMinutes: number;

  // Actions
  setBootstrapping: (value: boolean) => void;
  setSession: (params: {
    user: AuthUser;
    accessToken: string;
    refreshToken?: string | null;
    rememberMe?: boolean;
  }) => void;
  updateAccessToken: (accessToken: string, refreshToken?: string | null) => void;
  clearSession: () => void;
  setAppLockEnabled: (enabled: boolean) => void;
  setPinHash: (hash: string | null) => void;
  setLocked: (locked: boolean) => void;
  markBackgrounded: () => void;
  touchActivity: () => void;
  setInactivityTimeoutMinutes: (mins: number) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isBootstrapping: true,
      rememberMe: getStoredRememberMe(),

      appLockEnabled: false,
      pinHash: null,
      isLocked: false,
      backgroundedAt: null,
      lastActivityAt: Date.now(),
      inactivityTimeoutMinutes: 15,

      setBootstrapping: (value) => set({ isBootstrapping: value }),

      setSession: ({ user, accessToken, refreshToken, rememberMe }) => {
        const persistRefresh = rememberMe ?? get().rememberMe;
        setAccessToken(accessToken);
        if (refreshToken !== undefined) {
          setRefreshToken(refreshToken, persistRefresh);
        }
        set({
          user,
          isAuthenticated: true,
          isBootstrapping: false,
          rememberMe: persistRefresh,
          isLocked: false,
          lastActivityAt: Date.now(),
        });
      },

      updateAccessToken: (accessToken, refreshToken) => {
        setAccessToken(accessToken);
        if (refreshToken) {
          setRefreshToken(refreshToken, get().rememberMe);
        }
        set({ isAuthenticated: true, isBootstrapping: false });
      },

      clearSession: () => {
        clearAllTokens();
        set({
          user: null,
          isAuthenticated: false,
          isBootstrapping: false,
          isLocked: false,
          backgroundedAt: null,
        });
      },

      setAppLockEnabled: (enabled) => set({ appLockEnabled: enabled }),
      setPinHash: (hash) => set({ pinHash: hash }),
      setLocked: (locked) => set({ isLocked: locked }),
      markBackgrounded: () => set({ backgroundedAt: Date.now() }),
      touchActivity: () => set({ lastActivityAt: Date.now() }),
      setInactivityTimeoutMinutes: (mins) => set({ inactivityTimeoutMinutes: mins }),
    }),
    {
      name: 'olive_auth_meta',
      storage: createJSONStorage(() => localStorage),
      // Never persist accessToken or ephemeral lock timers beyond security config
      partialize: (state) => ({
        user: state.user,
        rememberMe: state.rememberMe,
        appLockEnabled: state.appLockEnabled,
        pinHash: state.pinHash,
        inactivityTimeoutMinutes: state.inactivityTimeoutMinutes,
      }),
    }
  )
);
