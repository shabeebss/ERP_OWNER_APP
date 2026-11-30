import { Outlet } from 'react-router-dom';
import { OfflineBanner } from '@/pwa/OfflineBanner';

export function AuthLayout() {
  return (
    <div className="min-h-dvh bg-slate-100 dark:bg-slate-950">
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-slate-50 sm:border-x sm:border-slate-200/80 sm:shadow-xl dark:bg-slate-950 dark:sm:border-slate-800">
        <OfflineBanner />
        <main className="flex flex-1 flex-col justify-center px-5 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] pt-[calc(2rem+env(safe-area-inset-top,0px))]">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
