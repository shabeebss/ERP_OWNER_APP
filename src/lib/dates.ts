import {
  endOfMonth,
  endOfQuarter,
  endOfWeek,
  format,
  isValid,
  parseISO,
  startOfMonth,
  startOfQuarter,
  startOfWeek,
  subDays,
  subMonths,
} from 'date-fns';

export type DatePreset =
  | 'today'
  | 'yesterday'
  | 'this_week'
  | 'this_month'
  | 'last_month'
  | 'this_quarter'
  | 'this_fy'
  | 'custom';

export interface DateRangeValue {
  preset: DatePreset;
  fromDate: string; // yyyy-MM-dd
  toDate: string; // yyyy-MM-dd
  label: string;
}

export const DATE_PRESETS: ReadonlyArray<{ id: Exclude<DatePreset, 'custom'>; label: string }> = [
  { id: 'today', label: 'Today' },
  { id: 'yesterday', label: 'Yesterday' },
  { id: 'this_week', label: 'This Week' },
  { id: 'this_month', label: 'This Month' },
  { id: 'last_month', label: 'Last Month' },
  { id: 'this_quarter', label: 'This Quarter' },
  { id: 'this_fy', label: 'This FY (Apr–Mar)' },
];

const API_FMT = 'yyyy-MM-dd';

export function getIndianFinancialYearRange(ref: Date = new Date()): { start: Date; end: Date } {
  const year = ref.getFullYear();
  const month = ref.getMonth(); // 0-indexed: Jan = 0, Apr = 3
  const fyStartYear = month >= 3 ? year : year - 1;
  return {
    start: new Date(fyStartYear, 3, 1),
    end: new Date(fyStartYear + 1, 2, 31),
  };
}

export function getPresetRange(
  preset: Exclude<DatePreset, 'custom'>,
  now: Date = new Date()
): DateRangeValue {
  switch (preset) {
    case 'today': {
      const d = format(now, API_FMT);
      return { preset, fromDate: d, toDate: d, label: 'Today' };
    }
    case 'yesterday': {
      const y = format(subDays(now, 1), API_FMT);
      return { preset, fromDate: y, toDate: y, label: 'Yesterday' };
    }
    case 'this_week': {
      const s = startOfWeek(now, { weekStartsOn: 1 });
      const e = endOfWeek(now, { weekStartsOn: 1 });
      return {
        preset,
        fromDate: format(s, API_FMT),
        toDate: format(e > now ? now : e, API_FMT),
        label: 'This Week',
      };
    }
    case 'this_month': {
      const s = startOfMonth(now);
      const e = endOfMonth(now);
      return {
        preset,
        fromDate: format(s, API_FMT),
        toDate: format(e > now ? now : e, API_FMT),
        label: 'This Month',
      };
    }
    case 'last_month': {
      const prev = subMonths(now, 1);
      return {
        preset,
        fromDate: format(startOfMonth(prev), API_FMT),
        toDate: format(endOfMonth(prev), API_FMT),
        label: 'Last Month',
      };
    }
    case 'this_quarter': {
      const s = startOfQuarter(now);
      const e = endOfQuarter(now);
      return {
        preset,
        fromDate: format(s, API_FMT),
        toDate: format(e > now ? now : e, API_FMT),
        label: 'This Quarter',
      };
    }
    case 'this_fy': {
      const { start, end } = getIndianFinancialYearRange(now);
      return {
        preset,
        fromDate: format(start, API_FMT),
        toDate: format(end > now ? now : end, API_FMT),
        label: 'This FY',
      };
    }
  }
}

export function formatShortDate(dateStr: string | undefined | null): string {
  if (!dateStr) return '—';
  const parsed = parseISO(dateStr);
  if (!isValid(parsed)) {
    const fallback = new Date(dateStr);
    return isValid(fallback) ? format(fallback, 'dd MMM yy') : dateStr;
  }
  return format(parsed, 'dd MMM yy');
}

export function formatRangeLabel(fromDate: string, toDate: string): string {
  if (fromDate === toDate) return formatShortDate(fromDate);
  return `${formatShortDate(fromDate)} – ${formatShortDate(toDate)}`;
}

export function getTimeGreeting(now: Date = new Date()): string {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}
