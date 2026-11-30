import { RefreshCw } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';

export function UpdateToast() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  if (!needRefresh) return null;

  return (
    <div
      role="alert"
      className="fixed bottom-[calc(76px+env(safe-area-inset-bottom,0px))] left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-[448px] -translate-x-1/2 items-center justify-between gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-white shadow-xl dark:bg-slate-800"
    >
      <p className="text-xs font-medium">New version available</p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setNeedRefresh(false)}
          className="min-h-[36px] rounded-lg px-2.5 text-xs font-medium text-slate-300 hover:text-white"
        >
          Later
        </button>
        <button
          type="button"
          onClick={() => updateServiceWorker(true)}
          className="tap-press inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-olive-600 px-3 text-xs font-semibold text-white hover:bg-olive-500"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>
    </div>
  );
}
