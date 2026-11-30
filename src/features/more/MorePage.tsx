import { useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  ChevronRight,
  LogOut,
  Moon,
  Receipt,
  Settings,
  ShoppingBag,
  Sun,
  Terminal,
  Truck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { logoutRequest } from '@/api/modules/auth';
import { Badge, Card } from '@/components/ui';
import { env } from '@/lib/env';
import { getRefreshToken } from '@/lib/tokenStorage';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';

interface MenuGroup {
  groupTitle: string;
  items: Array<{
    to: string;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
    badge?: string;
  }>;
}

const MENU_GROUPS: MenuGroup[] = [
  {
    groupTitle: 'Trade & Inward Operations',
    items: [
      {
        to: '/sales?tab=purchases',
        title: 'Purchases & Supplier Bills',
        subtitle: 'Paper, printer purchases, returns & orders',
        icon: ShoppingBag,
        color: 'bg-sky-50 text-sky-600 dark:bg-sky-950/60 dark:text-sky-400',
        badge: 'Inward',
      },
      {
        to: '/more/logistics',
        title: 'Delivery & Dispatch',
        subtitle: 'Active riders, dispatched orders & COD tracking',
        icon: Truck,
        color: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400',
        badge: 'Riders',
      },
    ],
  },
  {
    groupTitle: 'Publishing & People',
    items: [
      {
        to: '/more/royalties',
        title: 'Author Royalties',
        subtitle: 'Contracts, sales commissions & payable balance',
        icon: BookOpen,
        color: 'bg-purple-50 text-purple-600 dark:bg-purple-950/60 dark:text-purple-400',
        badge: 'Authors',
      },
      {
        to: '/more/staff',
        title: 'Staff, Cashiers & Salaries',
        subtitle: 'Active counters, shifts, paid & pending salaries',
        icon: Users,
        color: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400',
        badge: 'HR',
      },
    ],
  },
  {
    groupTitle: 'Taxes & Compliance',
    items: [
      {
        to: '/more/tax',
        title: 'GST Tax Reports',
        subtitle: 'Output vs Input credit & return adjustments',
        icon: Receipt,
        color: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
        badge: 'GST Filing',
      },
    ],
  },
  {
    groupTitle: 'Application & Preferences',
    items: [
      {
        to: '/more/settings',
        title: 'Settings & Security',
        subtitle: 'Theme, PIN app lock, offline mode & profile',
        icon: Settings,
        color: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
      },
    ],
  },
];

export function MorePage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const clearSession = useAuthStore((s) => s.clearSession);
  const theme = useUIStore((s) => s.theme);
  const toggleTheme = useUIStore((s) => s.toggleTheme);
  const isDark = theme === 'dark';

  const handleLogout = async () => {
    const refresh = getRefreshToken();
    await logoutRequest(refresh);
    queryClient.clear();
    clearSession();
  };

  return (
    <div className="space-y-4">
      {/* Executive Profile Card */}
      <Card className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-olive-600 text-lg font-bold text-white shadow-sm">
              {(user?.name || 'O').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
                  {user?.name || 'Olive Owner'}
                </p>
                <Badge variant="olive">Owner</Badge>
              </div>
              <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                {user?.username || 'admin'} · Olive Publications
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to Day (Light) mode' : 'Switch to Night (Dark) mode'}
            className="tap-press inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                <span>Day Mode</span>
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-slate-600" />
                <span>Night Mode</span>
              </>
            )}
          </button>
        </div>
      </Card>

      {/* Categorized Menu Groups */}
      {MENU_GROUPS.map((group) => (
        <section key={group.groupTitle} className="space-y-1.5">
          <h3 className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            {group.groupTitle}
          </h3>
          <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
            {group.items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="tap-press flex min-h-[60px] items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {item.title}
                        </p>
                        {item.badge && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {item.badge}
                          </span>
                        )}
                      </div>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
                </Link>
              );
            })}
          </Card>
        </section>
      ))}

      {env.isDev && (
        <section className="space-y-1.5">
          <h3 className="px-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Developer Tools
          </h3>
          <Card padded={false}>
            <Link
              to="/dev/inspector"
              className="tap-press flex min-h-[60px] items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/50"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                  <Terminal className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    API Inspector (Dev)
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    Inspect raw endpoints and responses
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
            </Link>
          </Card>
        </section>
      )}

      <button
        type="button"
        onClick={handleLogout}
        className="tap-press flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
      >
        <LogOut className="h-4 w-4" />
        Logout
      </button>
    </div>
  );
}
