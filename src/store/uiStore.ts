import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark' | 'system';

interface UIState {
  theme: ThemeMode;
  hideAmountsOnBackground: boolean;
  isAppHidden: boolean;
  installBannerDismissed: boolean;
  dateSheetOpen: boolean;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  setHideAmountsOnBackground: (value: boolean) => void;
  setAppHidden: (hidden: boolean) => void;
  dismissInstallBanner: () => void;
  setDateSheetOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      theme: 'light',
      hideAmountsOnBackground: true,
      isAppHidden: false,
      installBannerDismissed: false,
      dateSheetOpen: false,

      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === 'dark' ? 'light' : 'dark',
        })),
      setHideAmountsOnBackground: (value) => set({ hideAmountsOnBackground: value }),
      setAppHidden: (hidden) => set({ isAppHidden: hidden }),
      dismissInstallBanner: () => set({ installBannerDismissed: true }),
      setDateSheetOpen: (open) => set({ dateSheetOpen: open }),
    }),
    {
      name: 'olive_ui_settings',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        hideAmountsOnBackground: state.hideAmountsOnBackground,
        installBannerDismissed: state.installBannerDismissed,
      }),
    }
  )
);
