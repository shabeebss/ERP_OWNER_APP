import { Download, PlusSquare, Share, X } from 'lucide-react';
import { useState } from 'react';
import { BottomSheet } from '@/components/ui/BottomSheet';
import { useUIStore } from '@/store/uiStore';
import { usePwaInstall } from './usePwaInstall';

export function IosInstallSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Install Olive Owner on iPhone"
      subtitle="Add to Home Screen for full-screen native experience"
    >
      <ol className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <li className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-olive-600 text-xs font-bold text-white">
            1
          </span>
          <div className="flex-1">
            Tap the <span className="inline-flex items-center gap-1 font-semibold">Share <Share className="inline h-4 w-4 text-olive-600" /></span> button in Safari&apos;s toolbar.
          </div>
        </li>
        <li className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-olive-600 text-xs font-bold text-white">
            2
          </span>
          <div className="flex-1">
            Scroll down and tap{' '}
            <span className="inline-flex items-center gap-1 font-semibold">
              Add to Home Screen <PlusSquare className="inline h-4 w-4 text-olive-600" />
            </span>.
          </div>
        </li>
        <li className="flex items-start gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-olive-600 text-xs font-bold text-white">
            3
          </span>
          <div className="flex-1">
            Tap <span className="font-semibold">Add</span> in the top-right corner to launch Olive Owner from your home screen.
          </div>
        </li>
      </ol>
      <button
        type="button"
        onClick={onClose}
        className="tap-press mt-4 min-h-[46px] w-full rounded-xl bg-olive-600 text-sm font-semibold text-white"
      >
        Got it
      </button>
    </BottomSheet>
  );
}

export function InstallPrompt() {
  const { isInstalled, canPrompt, isIos, triggerInstall } = usePwaInstall();
  const dismissed = useUIStore((s) => s.installBannerDismissed);
  const dismiss = useUIStore((s) => s.dismissInstallBanner);
  const [iosSheetOpen, setIosSheetOpen] = useState(false);

  if (isInstalled || dismissed || (!canPrompt && !isIos)) {
    return null;
  }

  const handleInstallClick = async () => {
    if (canPrompt) {
      await triggerInstall();
    } else if (isIos) {
      setIosSheetOpen(true);
    }
  };

  return (
    <>
      <div className="mx-4 mt-3 flex items-center justify-between gap-2 rounded-2xl border border-olive-200 bg-olive-50 px-3.5 py-2.5 dark:border-olive-900/60 dark:bg-olive-950/50">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/icons/icon-192.png"
            alt=""
            className="h-9 w-9 shrink-0 rounded-xl shadow-sm"
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-olive-900 dark:text-olive-100">
              Install Olive Owner
            </p>
            <p className="truncate text-[11px] text-olive-700 dark:text-olive-300">
              Quick home-screen access
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handleInstallClick}
            className="tap-press inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-olive-600 px-3 text-xs font-semibold text-white hover:bg-olive-700"
          >
            <Download className="h-3.5 w-3.5" />
            Install
          </button>
          <button
            type="button"
            onClick={dismiss}
            aria-label="Dismiss install banner"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-olive-700 hover:bg-olive-100 dark:text-olive-300 dark:hover:bg-olive-900/50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <IosInstallSheet open={iosSheetOpen} onClose={() => setIosSheetOpen(false)} />
    </>
  );
}
