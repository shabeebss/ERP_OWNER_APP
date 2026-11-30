const inrStandard = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrDecimals = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numStandard = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export interface FormatINROptions {
  compact?: boolean;
  decimals?: boolean;
  showSign?: boolean;
}

export function formatINR(value: number | null | undefined, options: FormatINROptions = {}): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '₹0';

  const { compact = false, decimals = false, showSign = false } = options;
  const isNeg = num < 0;
  const abs = Math.abs(num);
  const signPrefix = isNeg ? '-' : showSign && num > 0 ? '+' : '';

  if (compact) {
    if (abs >= 1_00_00_000) {
      const cr = abs / 1_00_00_000;
      const formatted = cr >= 100 ? cr.toFixed(0) : cr >= 10 ? cr.toFixed(1) : cr.toFixed(2);
      return `${signPrefix}₹${trimTrailingZeros(formatted)}Cr`;
    }
    if (abs >= 1_00_000) {
      const l = abs / 1_00_000;
      const formatted = l >= 100 ? l.toFixed(0) : l >= 10 ? l.toFixed(1) : l.toFixed(2);
      return `${signPrefix}₹${trimTrailingZeros(formatted)}L`;
    }
    if (abs >= 1_000) {
      const k = abs / 1_000;
      const formatted = k >= 100 ? k.toFixed(0) : k.toFixed(1);
      return `${signPrefix}₹${trimTrailingZeros(formatted)}K`;
    }
  }

  const formatter = decimals ? inrDecimals : inrStandard;
  const raw = formatter.format(abs);
  return `${signPrefix}${raw}`;
}

function trimTrailingZeros(val: string): string {
  return val.replace(/\.0+$/, '').replace(/(\.\d*[1-9])0+$/, '$1');
}

export function formatNumber(value: number | null | undefined, compact = false): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '0';
  const isNeg = num < 0;
  const abs = Math.abs(num);
  const prefix = isNeg ? '-' : '';

  if (compact) {
    if (abs >= 1_00_00_000) {
      return `${prefix}${trimTrailingZeros((abs / 1_00_00_000).toFixed(2))}Cr`;
    }
    if (abs >= 1_00_000) {
      return `${prefix}${trimTrailingZeros((abs / 1_00_000).toFixed(2))}L`;
    }
    if (abs >= 1_000) {
      return `${prefix}${trimTrailingZeros((abs / 1_000).toFixed(1))}K`;
    }
  }
  return `${prefix}${numStandard.format(abs)}`;
}

export function formatPercent(value: number | null | undefined, showSign = true): string {
  const num = Number(value ?? 0);
  if (!Number.isFinite(num)) return '0%';
  const sign = showSign && num > 0 ? '+' : '';
  return `${sign}${num.toFixed(1)}%`;
}
