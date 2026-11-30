import { useFilterStore } from '@/store/filterStore';
import type { DateRangeParams } from '@/api/params';

export function useGlobalDateRange(): DateRangeParams {
  const fromDate = useFilterStore((s) => s.fromDate);
  const toDate = useFilterStore((s) => s.toDate);
  return { fromDate, toDate };
}
