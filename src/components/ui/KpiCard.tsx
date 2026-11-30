import { formatNumber } from '@/lib/format';
import { AmountText } from './AmountText';
import { Card } from './Card';
import { Skeleton } from './Skeleton';

interface KpiCardProps {
  label: string;
  value: number;
  isCurrency?: boolean;
  compact?: boolean;
  changePercent?: number;
  subtitle?: string;
  loading?: boolean;
  highlight?: boolean;
  className?: string;
}

export function KpiCard({
  label,
  value,
  isCurrency = true,
  compact = true,
  changePercent,
  subtitle,
  loading = false,
  highlight = false,
  className = '',
}: KpiCardProps) {
  if (loading) {
    return (
      <Card className={`min-h-[104px] ${className}`}>
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="mt-3 h-7 w-28" />
        <Skeleton className="mt-2.5 h-3 w-16" />
      </Card>
    );
  }

  const hasDelta = changePercent !== undefined && Number.isFinite(changePercent);
  const isPositive = (changePercent ?? 0) >= 0;

  return (
    <Card
      className={`relative min-h-[104px] overflow-hidden ${
        highlight
          ? 'border-olive-300/80 bg-white shadow-soft dark:border-olive-800/80 dark:bg-slate-900 ring-1 ring-olive-500/15'
          : ''
      } ${className}`}
    >
      {highlight && (
        <div className="absolute inset-y-0 left-0 w-1 bg-olive-600 rounded-l-card" />
      )}
      <div className="flex items-start justify-between gap-2">
        <p
          className={`text-xs font-medium leading-tight ${
            highlight ? 'text-olive-800 dark:text-olive-300 font-semibold' : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {label}
        </p>
        {hasDelta && (
          <span
            className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
              isPositive
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
            }`}
          >
            <span aria-hidden="true">{isPositive ? '▲' : '▼'}</span>
            {Math.abs(changePercent!).toFixed(1)}%
          </span>
        )}
      </div>

      <div className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        {isCurrency ? (
          <AmountText
            value={value}
            compact={compact}
            className={highlight ? '!text-olive-700 dark:!text-olive-400 font-extrabold' : ''}
          />
        ) : (
          <span className="tabular-nums">{formatNumber(value, false)}</span>
        )}
      </div>

      {subtitle && (
        <p className="mt-1 truncate text-[11px] text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>
      )}
    </Card>
  );
}
