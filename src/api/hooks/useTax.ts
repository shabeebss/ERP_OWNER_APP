import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { useGlobalDateRange } from '@/hooks/useGlobalDateRange';
import { fetchTaxIn, fetchTaxOut, fetchTaxSummary } from '@/api/modules/tax';

const REPORT_STALE_MS = 5 * 60 * 1000;

export function useTaxSummary() {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.tax.summary(range),
    queryFn: () => fetchTaxSummary(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
  });
}

export function useTaxIn() {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.tax.taxIn(range),
    queryFn: () => fetchTaxIn(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
  });
}

export function useTaxOut() {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.tax.taxOut(range),
    queryFn: () => fetchTaxOut(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
  });
}
