import { useIsFetching, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  Calendar,
  Home,
  IndianRupee,
  LayoutGrid,
  Moon,
  Package,
  RefreshCw,
  Sun,
  TrendingUp,
} from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { DateRangeSheet } from '@/components/ui/DateRangeSheet';
import { env } from '@/lib/env';
import { InstallPrompt } from '@/pwa/InstallPrompt';
import { OfflineBanner } from '@/pwa/OfflineBanner';
import { UpdateToast } from '@/pwa/UpdateToast';
import { useFilterStore } from '@/store/filterStore';
import { useUIStore } from '@/store/uiStore';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/sales': 'Sales & Trade',
  '/finance': 'Financials & Cash',
  '/stock': 'Inventory & Stock',
  '/more': 'More Reports',
  '/more/royalties': 'Author Royalties',
  '/more/logistics': 'Delivery Tracking',
  '/more/staff': 'Staff & Cashiers',
  '/more/tax': 'Tax Reports (GST)',
  '/more/settings': 'Settings & Security',
  '/dev/inspector': 'API Inspector',
};

const TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/sales', label: 'Sales', icon: TrendingUp, end: false },
  { to: '/finance', label: 'Finance', icon: IndianRupee, end: false },
  { to: '/stock', label: 'Stock', icon: Package, end: false },
  { to: '/more', label: 'More', icon: LayoutGrid, end: false },
] as const;

export function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const isFetching = useIsFetching();

  const dateLabel = useFilterStore((s) => s.label);
  const dateSheetOpen = useUIStore((s) => s.dateSheetOpen);
  const setDateSheetOpen = useUIStore((s) => s.setDateSheetOpen);
  const theme = useUIStore((s) => s.theme);
  const toggleTheme = useUIStore((s) => s.toggleTheme);
  const isDark = theme === 'dark';

  const pageTitle = ROUTE_TITLES[location.pathname] ?? 'Olive Owner';
  const isSubRoute =
    location.pathname.startsWith('/more/') || location.pathname.startsWith('/dev/');

  const handleGlobalRefresh = () => {
    void queryClient.invalidateQueries();
  };

  return (
    <div className="min-h-dvh bg-slate-100 dark:bg-slate-950">
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-slate-50 shadow-none sm:border-x sm:border-slate-200/80 sm:shadow-xl dark:bg-slate-950 dark:sm:border-slate-800">
        {/* Top App Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 pt-safe backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
          <OfflineBanner />
          <div className="flex h-14 items-center justify-between gap-2 px-3">
            <div className="flex min-w-0 items-center gap-2">
              {isSubRoute ? (
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  aria-label="Go back"
                  className="tap-press flex h-11 w-11 items-center justify-center rounded-xl text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
              ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-olive-600 shadow-sm">
                  <img src="/favicon.svg" alt="Olive" className="h-6 w-6 rounded-md" />
                </div>
              )}
              <div className="min-w-0">
                <h1 className="truncate text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
                  {pageTitle}
                </h1>
                {env.useMocks && (
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-olive-700 dark:text-olive-400">
                    Demo Mock Data
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setDateSheetOpen(true)}
                aria-label={`Change reporting period: ${dateLabel}`}
                className="tap-press inline-flex min-h-[36px] max-w-[136px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-soft hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <Calendar className="h-3.5 w-3.5 shrink-0 text-olive-600 dark:text-olive-400" />
                <span className="truncate">{dateLabel}</span>
              </button>

              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? 'Switch to Day (Light) mode' : 'Switch to Night (Dark) mode'}
                title={isDark ? 'Switch to Day mode' : 'Switch to Night mode'}
                className="tap-press flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 dark:text-amber-300 dark:hover:bg-slate-800"
              >
                {isDark ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </button>

              <button
                type="button"
                onClick={handleGlobalRefresh}
                aria-label="Refresh data"
                className="tap-press flex h-10 w-10 items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <RefreshCw className={`h-4 w-4 ${isFetching > 0 ? 'animate-spin text-olive-600' : ''}`} />
              </button>
            </div>
          </div>
        </header>

        {/* PWA Install Banner */}
        <InstallPrompt />

        {/* Main Content */}
        <main className="flex-1 px-4 pb-[calc(84px+env(safe-area-inset-bottom,0px))] pt-4">
          <div key={location.pathname} className="animate-page-enter">
            <Outlet />
          </div>
        </main>

        {/* Bottom Tab Bar */}
        <nav
          aria-label="Primary navigation"
          className="fixed bottom-0 left-1/2 z-30 w-full max-w-[480px] -translate-x-1/2 border-t border-slate-200/90 bg-white/95 pb-safe shadow-nav backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95"
        >
          <div className="grid grid-cols-5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <NavLink
                  key={tab.to}
                  to={tab.to}
                  end={tab.end}
                  className={({ isActive }) =>
                    `tap-press flex min-h-[58px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[11px] font-semibold transition-colors ${
                      isActive
                        ? 'text-olive-700 dark:text-olive-400'
                        : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`flex h-7 w-12 items-center justify-center rounded-full transition-colors ${
                          isActive ? 'bg-olive-100 dark:bg-olive-950/80' : ''
                        }`}
                      >
                        <Icon className="h-[19px] w-[19px]" strokeWidth={isActive ? 2.4 : 2} />
                      </span>
                      <span>{tab.label}</span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        <DateRangeSheet open={dateSheetOpen} onClose={() => setDateSheetOpen(false)} />
        <UpdateToast />
      </div>
    </div>
  );
}
