import { apiGet } from '@/api/client';
import { API_ENDPOINTS } from '@/api/endpoints';
import { buildDateQueryParams, DateRangeParams } from '@/api/params';
import {
  BestSellingProduct,
  KpiMetric,
  normalizeBestSellingProducts,
  normalizeKpiMetric,
  normalizeRecentTransactions,
  normalizeSaleOverview,
  RecentTransaction,
  SaleOverviewPoint,
} from '@/api/adapters/dashboard';

export async function fetchDashboardRevenue(range: DateRangeParams): Promise<KpiMetric> {
  const raw = await apiGet(API_ENDPOINTS.DASHBOARD_REVENUE, buildDateQueryParams(range));
  return normalizeKpiMetric(raw, ['revenue', 'total_revenue']);
}

export async function fetchDashboardSaleOverview(
  range: DateRangeParams
): Promise<SaleOverviewPoint[]> {
  const raw = await apiGet(API_ENDPOINTS.DASHBOARD_SALE_OVERVIEW, buildDateQueryParams(range));
  return normalizeSaleOverview(raw);
}

export async function fetchDashboardTotalSales(range: DateRangeParams): Promise<KpiMetric> {
  const raw = await apiGet(API_ENDPOINTS.DASHBOARD_TOTAL_SALES, buildDateQueryParams(range));
  return normalizeKpiMetric(raw, ['total_sale_count', 'total_sales', 'totalSales', 'count']);
}

export async function fetchDashboardTotalPurchases(range: DateRangeParams): Promise<KpiMetric> {
  const raw = await apiGet(API_ENDPOINTS.DASHBOARD_TOTAL_PURCHASES, buildDateQueryParams(range));
  return normalizeKpiMetric(raw, [
    'total_purchase',
    'total_purchase_count',
    'total_purchases',
    'totalPurchases',
    'count',
  ]);
}

export async function fetchDashboardCustomerCount(range: DateRangeParams): Promise<KpiMetric> {
  const raw = await apiGet(API_ENDPOINTS.DASHBOARD_CUSTOMER_COUNT, buildDateQueryParams(range));
  return normalizeKpiMetric(raw, ['customer_count', 'customerCount', 'total_customers', 'count']);
}

export async function fetchDashboardNewCustomerCount(range: DateRangeParams): Promise<KpiMetric> {
  const raw = await apiGet(
    API_ENDPOINTS.DASHBOARD_NEW_CUSTOMER_COUNT,
    buildDateQueryParams(range)
  );
  return normalizeKpiMetric(raw, [
    'new_customers_last_30_days',
    'new_customer_count',
    'newCustomerCount',
    'new_customers',
    'count',
  ]);
}

export async function fetchBestSellingProducts(
  range: DateRangeParams
): Promise<BestSellingProduct[]> {
  const raw = await apiGet(
    API_ENDPOINTS.DASHBOARD_BEST_SELLING_PRODUCTS,
    buildDateQueryParams(range)
  );
  return normalizeBestSellingProducts(raw);
}

export async function fetchRecentSales(range: DateRangeParams): Promise<RecentTransaction[]> {
  const raw = await apiGet(API_ENDPOINTS.DASHBOARD_RECENT_SALES, buildDateQueryParams(range));
  return normalizeRecentTransactions(raw, 'sale');
}

export async function fetchRecentPurchases(range: DateRangeParams): Promise<RecentTransaction[]> {
  const raw = await apiGet(
    API_ENDPOINTS.DASHBOARD_RECENT_PURCHASES,
    buildDateQueryParams(range)
  );
  return normalizeRecentTransactions(raw, 'purchase');
}
