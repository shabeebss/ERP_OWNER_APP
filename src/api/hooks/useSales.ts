import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { useGlobalDateRange } from '@/hooks/useGlobalDateRange';
import {
  approveSaleReturn,
  fetchCustomerSalesHistory,
  fetchDiscountsReport,
  fetchGroupWisePurchase,
  fetchGroupWiseSale,
  fetchPurchaseReturnsSummary,
  fetchPurchasesSettlement,
  fetchPurchasesSummary,
  fetchSaleReturns,
  fetchSaleReturnsSummary,
  fetchSalesOrders,
  fetchSalesSettlement,
  fetchSalesSummary,
  rejectSaleReturn,
  updateSalesOrdersStatus,
} from '@/api/modules/sales';

const REPORT_STALE_MS = 5 * 60 * 1000;

export function useSalesSummary(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.sales.summary(range),
    queryFn: () => fetchSalesSummary(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useSalesSettlement(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.sales.settlement(range),
    queryFn: () => fetchSalesSettlement(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function usePurchasesSummary(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.sales.purchasesSummary(range),
    queryFn: () => fetchPurchasesSummary(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function usePurchasesSettlement(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.sales.purchasesSettlement(range),
    queryFn: () => fetchPurchasesSettlement(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useSaleReturnsSummary(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.sales.saleReturns(range),
    queryFn: () => fetchSaleReturnsSummary(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function usePurchaseReturnsSummary(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.sales.purchaseReturns(range),
    queryFn: () => fetchPurchaseReturnsSummary(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useGroupWiseSale(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.sales.groupWiseSale(range),
    queryFn: () => fetchGroupWiseSale(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useGroupWisePurchase(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.sales.groupWisePurchase(range),
    queryFn: () => fetchGroupWisePurchase(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useDiscountsReport(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.sales.discounts(range),
    queryFn: () => fetchDiscountsReport(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useSalesOrders(status?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.sales.orders(status),
    queryFn: () => fetchSalesOrders(status),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useUpdateSalesOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (orderIds: number[]) => updateSalesOrdersStatus(orderIds),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.sales.all }),
  });
}

export function useCustomerSalesHistory(customerId: number | null) {
  return useQuery({
    queryKey: queryKeys.sales.byCustomer(customerId ?? 0),
    queryFn: () => fetchCustomerSalesHistory(customerId!),
    staleTime: REPORT_STALE_MS,
    enabled: customerId !== null && customerId > 0,
  });
}

export function useSaleReturns(enabled = true) {
  return useQuery({
    queryKey: queryKeys.sales.returnRequests(),
    queryFn: fetchSaleReturns,
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useApproveSaleReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (requestId: number) => approveSaleReturn(requestId),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.sales.all }),
  });
}

export function useRejectSaleReturn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, reason }: { requestId: number; reason: string }) =>
      rejectSaleReturn(requestId, reason),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: queryKeys.sales.all }),
  });
}
