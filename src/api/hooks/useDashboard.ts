import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { useGlobalDateRange } from '@/hooks/useGlobalDateRange';
import {
  fetchBestSellingProducts,
  fetchDashboardCustomerCount,
  fetchDashboardNewCustomerCount,
  fetchDashboardRevenue,
  fetchDashboardSaleOverview,
  fetchDashboardTotalPurchases,
  fetchDashboardTotalSales,
  fetchRecentPurchases,
  fetchRecentSales,
} from '@/api/modules/dashboard';

const DASHBOARD_STALE_MS = 2 * 60 * 1000;

export function useDashboardRevenue() {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.dashboard.revenue(range),
    queryFn: () => fetchDashboardRevenue(range),
    staleTime: DASHBOARD_STALE_MS,
    refetchOnWindowFocus: true,
  });
}

export function useDashboardSaleOverview() {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.dashboard.saleOverview(range),
    queryFn: () => fetchDashboardSaleOverview(range),
    staleTime: DASHBOARD_STALE_MS,
    refetchOnWindowFocus: true,
  });
}

export function useDashboardTotalSales() {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.dashboard.totalSales(range),
    queryFn: () => fetchDashboardTotalSales(range),
    staleTime: DASHBOARD_STALE_MS,
    refetchOnWindowFocus: true,
  });
}

export function useDashboardTotalPurchases() {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.dashboard.totalPurchases(range),
    queryFn: () => fetchDashboardTotalPurchases(range),
    staleTime: DASHBOARD_STALE_MS,
    refetchOnWindowFocus: true,
  });
}

export function useDashboardCustomerCount() {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.dashboard.customerCount(range),
    queryFn: () => fetchDashboardCustomerCount(range),
    staleTime: DASHBOARD_STALE_MS,
    refetchOnWindowFocus: true,
  });
}

export function useDashboardNewCustomerCount() {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.dashboard.newCustomerCount(range),
    queryFn: () => fetchDashboardNewCustomerCount(range),
    staleTime: DASHBOARD_STALE_MS,
    refetchOnWindowFocus: true,
  });
}

export function useBestSellingProducts() {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.dashboard.bestSellingProducts(range),
    queryFn: () => fetchBestSellingProducts(range),
    staleTime: DASHBOARD_STALE_MS,
    refetchOnWindowFocus: true,
  });
}

export function useRecentSales() {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.dashboard.recentSales(range),
    queryFn: () => fetchRecentSales(range),
    staleTime: DASHBOARD_STALE_MS,
    refetchOnWindowFocus: true,
  });
}

export function useRecentPurchases() {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.dashboard.recentPurchases(range),
    queryFn: () => fetchRecentPurchases(range),
    staleTime: DASHBOARD_STALE_MS,
    refetchOnWindowFocus: true,
  });
}
