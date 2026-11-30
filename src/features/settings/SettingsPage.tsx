import { useQueryClient } from '@tanstack/react-query';
import {
  Check,
  Download,
  EyeOff,
  Lock,
  LogOut,
  Monitor,
  Moon,
  Shield,
  Sun,
} from 'lucide-react';
import { useState } from 'react';
import { logoutRequest } from '@/api/modules/auth';
import { Badge, BottomSheet, Card, SectionHeader } from '@/components/ui';
import { env } from '@/lib/env';
import { getRefreshToken, hashSecret } from '@/lib/tokenStorage';
import { IosInstallSheet } from '@/pwa/InstallPrompt';
import { usePwaInstall } from '@/pwa/usePwaInstall';
import { useAuthStore } from '@/store/authStore';
import { ThemeMode, useUIStore } from '@/store/uiStore';

const THEME_OPTIONS: ReadonlyArray<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
  { id: 'light', label: 'Day (Light)', icon: Sun },
  { id: 'dark', label: 'Night (Dark)', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];

export function SettingsPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const appLockEnabled = useAuthStore((s) => s.appLockEnabled);
  const pinHash = useAuthStore((s) => s.pinHash);
  const inactivityTimeoutMinutes = useAuthStore((s) => s.inactivityTimeoutMinutes);
  const setAppLockEnabled = useAuthStore((s) => s.setAppLockEnabled);
  const setPinHash = useAuthStore((s) => s.setPinHash);
  const setInactivityTimeoutMinutes = useAuthStore((s) => s.setInactivityTimeoutMinutes);
  const clearSession = useAuthStore((s) => s.clearSession);

  const theme = useUIStore((s) => s.theme);
  const setTheme = useUIStore((s) => s.setTheme);
  const hideAmountsOnBackground = useUIStore((s) => s.hideAmountsOnBackground);
  const setHideAmountsOnBackground = useUIStore((s) => s.setHideAmountsOnBackground);

  const { isInstalled, canPrompt, isIos, triggerInstall } = usePwaInstall();

  const [pinSheetOpen, setPinSheetOpen] = useState(false);
  const [iosSheetOpen, setIosSheetOpen] = useState(false);
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);

  const handleToggleAppLock = () => {
    if (appLockEnabled) {
      setAppLockEnabled(false);
    } else {
      setNewPin('');
      setConfirmPin('');
      setPinError(null);
      setPinSheetOpen(true);
    }
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    if (!/^\d{4,6}$/.test(newPin)) {
      setPinError('PIN must be 4 to 6 digits');
      return;
    }
    if (newPin !== confirmPin) {
      setPinError('PINs do not match');
      return;
    }
    const hashed = await hashSecret(newPin);
    setPinHash(hashed);
    setAppLockEnabled(true);
    setPinSheetOpen(false);
  };

  const handleInstall = async () => {
    if (canPrompt) {
      await triggerInstall();
    } else if (isIos) {
      setIosSheetOpen(true);
    }
  };

  const handleLogout = async () => {
    const refresh = getRefreshToken();
    await logoutRequest(refresh);
    queryClient.clear();
    clearSession();
  };

  return (
    <div className="space-y-5">
      {/* User Profile */}
      <Card className="flex items-center gap-3.5">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-olive-600 text-xl font-bold text-white">
          {(user?.name || 'O').charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="truncate text-base font-bold text-slate-900 dark:text-slate-100">
              {user?.name || 'Chairman'}
            </h2>
            <Badge variant="olive">{user?.role || 'Owner'}</Badge>
          </div>
          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
            {user?.email || user?.username}
          </p>
        </div>
      </Card>

      {/* Theme */}
      <section className="space-y-2">
        <SectionHeader title="Appearance" />
        <Card className="grid grid-cols-3 gap-2">
          {THEME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = theme === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setTheme(opt.id)}
                className={`tap-press flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-xl border text-xs font-semibold transition-colors ${
                  active
                    ? 'border-olive-600 bg-olive-50 text-olive-800 dark:border-olive-500 dark:bg-olive-950/60 dark:text-olive-200'
                    : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                {opt.label}
              </button>
            );
          })}
        </Card>
      </section>

      {/* Security */}
      <section className="space-y-2">
        <SectionHeader title="Security & Privacy" />
        <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
          <div className="flex min-h-[60px] items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-3">
              <Lock className="h-5 w-5 text-olive-600 dark:text-olive-400" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  App Lock (PIN)
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Lock after 1 min in background
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={appLockEnabled}
              aria-label="Toggle app lock"
              onClick={handleToggleAppLock}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                appLockEnabled ? 'bg-olive-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  appLockEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {appLockEnabled && pinHash && (
            <div className="flex items-center justify-between px-4 py-2.5 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Security PIN configured</span>
              <button
                type="button"
                onClick={() => {
                  setNewPin('');
                  setConfirmPin('');
                  setPinError(null);
                  setPinSheetOpen(true);
                }}
                className="font-semibold text-olive-700 dark:text-olive-400"
              >
                Change PIN
              </button>
            </div>
          )}

          <div className="flex min-h-[60px] items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-3">
              <EyeOff className="h-5 w-5 text-slate-500" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Hide Numbers in Switcher
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Blur ₹ amounts when app loses focus
                </p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={hideAmountsOnBackground}
              aria-label="Toggle privacy blur"
              onClick={() => setHideAmountsOnBackground(!hideAmountsOnBackground)}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                hideAmountsOnBackground ? 'bg-olive-600' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                  hideAmountsOnBackground ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex min-h-[60px] items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-slate-500" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Auto-Logout Inactivity
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  While app is open in foreground
                </p>
              </div>
            </div>
            <select
              aria-label="Inactivity timeout"
              value={inactivityTimeoutMinutes}
              onChange={(e) => setInactivityTimeoutMinutes(Number(e.target.value))}
              className="min-h-[38px] rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value={5}>5 min</option>
              <option value={15}>15 min</option>
              <option value={30}>30 min</option>
            </select>
          </div>
        </Card>
      </section>

      {/* Install & App Info */}
      <section className="space-y-2">
        <SectionHeader title="Application" />
        <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
          <div className="flex min-h-[56px] items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Install Olive Owner App
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isInstalled
                  ? 'Installed on this device'
                  : 'Add to your home screen for native access'}
              </p>
            </div>
            {isInstalled ? (
              <Badge variant="emerald">
                <Check className="mr-1 h-3 w-3" />
                Installed
              </Badge>
            ) : canPrompt || isIos ? (
              <button
                type="button"
                onClick={handleInstall}
                className="tap-press inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-olive-600 px-3.5 text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                Install
              </button>
            ) : (
              <Badge variant="slate">Browser menu</Badge>
            )}
          </div>

          <div className="flex items-center justify-between px-4 py-3 text-xs">
            <span className="text-slate-500 dark:text-slate-400">App Version</span>
            <span className="font-semibold text-slate-800 dark:text-slate-200">
              v{env.appVersion} ({env.useMocks ? 'Mock' : 'Live'})
            </span>
          </div>
        </Card>
      </section>

      <button
        type="button"
        onClick={handleLogout}
        className="tap-press flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 text-sm font-semibold text-red-700 hover:bg-red-100 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
      >
        <LogOut className="h-4 w-4" />
        Logout
      </button>

      {/* PIN Setup Sheet */}
      <BottomSheet
        open={pinSheetOpen}
        onClose={() => setPinSheetOpen(false)}
        title="Set App Lock PIN"
        subtitle="Required after backgrounding the app for 1 minute"
      >
        <form onSubmit={handleSavePin} className="space-y-3">
          <label className="block">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Enter 4–6 digit PIN
            </span>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={newPin}
              onChange={(e) => setNewPin(e.target.value)}
              placeholder="••••"
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-center text-lg tracking-[0.4em] dark:border-slate-700 dark:bg-slate-950"
              required
            />
          </label>
          <label className="block">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Confirm PIN
            </span>
            <input
              type="password"
              inputMode="numeric"
              maxLength={6}
              value={confirmPin}
              onChange={(e) => setConfirmPin(e.target.value)}
              placeholder="••••"
              className="mt-1.5 min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-center text-lg tracking-[0.4em] dark:border-slate-700 dark:bg-slate-950"
              required
            />
          </label>
          {pinError && <p className="text-xs text-red-600 dark:text-red-400">{pinError}</p>}
          <button
            type="submit"
            className="tap-press min-h-[48px] w-full rounded-xl bg-olive-600 text-sm font-semibold text-white"
          >
            Enable App Lock
          </button>
        </form>
      </BottomSheet>

      <IosInstallSheet open={iosSheetOpen} onClose={() => setIosSheetOpen(false)} />
    </div>
  );
}
