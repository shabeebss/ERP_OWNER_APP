import { AlertTriangle, RotateCw } from 'lucide-react';
import { getReadableErrorMessage } from '@/api/client';
import { Card } from './Card';

interface ErrorStateProps {
  title?: string;
  error?: unknown;
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Could not load data',
  error,
  message,
  onRetry,
}: ErrorStateProps) {
  const detail = message ?? (error ? getReadableErrorMessage(error) : 'Please try again.');

  return (
    <Card className="flex flex-col items-center justify-center border-red-200/80 py-8 text-center dark:border-red-900/50">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 dark:bg-red-950/60 dark:text-red-400">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">{detail}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="tap-press mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-olive-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-olive-700 focus:outline-none focus:ring-2 focus:ring-olive-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
        >
          <RotateCw className="h-4 w-4" />
          Retry
        </button>
      )}
    </Card>
  );
}
