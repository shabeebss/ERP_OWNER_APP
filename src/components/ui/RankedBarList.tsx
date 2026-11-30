import { formatNumber } from '@/lib/format';
import { AmountText } from './AmountText';
import { Card } from './Card';

export interface RankedBarItem {
  id: string;
  label: string;
  sublabel?: string;
  value: number;
  valueSuffix?: string;
  barPercent?: number;
  secondaryCount?: number;
  secondaryUnit?: string;
  secondaryText?: string;
}

interface RankedBarListProps {
  items: RankedBarItem[];
  isCurrency?: boolean;
  compact?: boolean;
}

export function RankedBarList({
  items,
  isCurrency = true,
  compact = true,
}: RankedBarListProps) {
  const maxVal = Math.max(...items.map((i) => Math.abs(i.value)), 1);

  return (
    <Card className="space-y-3.5">
      {items.map((item, idx) => {
        const computedPct =
          item.barPercent !== undefined ? item.barPercent : (Math.abs(item.value) / maxVal) * 100;
        const pct = Math.max(6, Math.min(100, computedPct));
        return (
          <div key={item.id}>
            <div className="flex items-baseline justify-between gap-2 text-sm">
              <div className="flex min-w-0 items-baseline gap-2">
                <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                    {item.label}
                  </p>
                  {item.sublabel && (
                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                      {item.sublabel}
                    </p>
                  )}
                </div>
              </div>

              <div className="shrink-0 text-right">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  {isCurrency ? (
                    <AmountText value={item.value} compact={compact} />
                  ) : (
                    <span className="tabular-nums">
                      {formatNumber(item.value)}
                      {item.valueSuffix ? ` ${item.valueSuffix}` : ''}
                    </span>
                  )}
                </div>
                {item.secondaryText ? (
                  <p className="text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                    {item.secondaryText}
                  </p>
                ) : (
                  item.secondaryCount !== undefined && (
                    <p className="text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                      {formatNumber(item.secondaryCount)} {item.secondaryUnit ?? 'units'}
                    </p>
                  )
                )}
              </div>
            </div>

            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-olive-600 transition-all duration-300 dark:bg-olive-500"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </Card>
  );
}
