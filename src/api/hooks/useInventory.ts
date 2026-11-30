import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { useGlobalDateRange } from '@/hooks/useGlobalDateRange';
import {
  fetchBatchExpired,
  fetchCurrentStocks,
  fetchProductRankings,
  fetchProductRevenueRankings,
  fetchStockValues,
} from '@/api/modules/inventory';

const REPORT_STALE_MS = 5 * 60 * 1000;

export function useCurrentStocks(product?: string, isNegative?: boolean) {
  return useQuery({
    queryKey: queryKeys.inventory.currentStocks(product, isNegative),
    queryFn: () => fetchCurrentStocks({ product, isNegative }),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
  });
}

export function useStockValues() {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.inventory.stockValues(range),
    queryFn: () => fetchStockValues(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
  });
}

export function useProductRankings(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.inventory.productRankings(range),
    queryFn: () => fetchProductRankings(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useProductRevenueRankings(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.inventory.productRevenueRankings(range),
    queryFn: () => fetchProductRevenueRankings(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useBatchExpired(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.inventory.batchExpired(range),
    queryFn: () => fetchBatchExpired(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}
