import { formatINR } from '@/lib/format';
import { useUIStore } from '@/store/uiStore';

interface AmountTextProps {
  value: number | null | undefined;
  compact?: boolean;
  decimals?: boolean;
  showSign?: boolean;
  colorBySign?: boolean;
  className?: string;
}

export function AmountText({
  value,
  compact = false,
  decimals = false,
  showSign = false,
  colorBySign = false,
  className = '',
}: AmountTextProps) {
  const isAppHidden = useUIStore((s) => s.isAppHidden);
  const hideAmountsOnBackground = useUIStore((s) => s.hideAmountsOnBackground);

  const num = Number(value ?? 0);
  const isNegative = num < 0;
  const formatted = formatINR(num, { compact, decimals, showSign });

  const colorClass = colorBySign
    ? isNegative
      ? 'text-red-600 dark:text-red-400'
      : num > 0
        ? 'text-emerald-600 dark:text-emerald-400'
        : ''
    : isNegative
      ? 'text-red-600 dark:text-red-400'
      : '';

  const blurClass = isAppHidden && hideAmountsOnBackground ? 'blur-sm select-none' : '';

  return (
    <span className={`tabular-nums ${colorClass} ${blurClass} ${className}`}>
      {formatted}
    </span>
  );
}
