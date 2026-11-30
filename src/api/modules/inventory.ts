import { apiGet } from '@/api/client';
import { API_ENDPOINTS } from '@/api/endpoints';
import { API_PARAM_NAMES, buildDateQueryParams, buildQueryParams, DateRangeParams } from '@/api/params';
import {
  BatchExpiryAlert,
  normalizeBatchExpired,
  normalizeCurrentStocks,
  normalizeProductRankings,
  normalizeStockValues,
  ProductRankingItem,
  StockItem,
  StockValuation,
} from '@/api/adapters/inventory';

export async function fetchCurrentStocks(params?: {
  product?: string;
  isNegative?: boolean;
}): Promise<StockItem[]> {
  const raw = await apiGet(
    API_ENDPOINTS.REPORT_CURRENT_STOCKS,
    buildQueryParams({
      [API_PARAM_NAMES.product]: params?.product,
      [API_PARAM_NAMES.isNegative]: params?.isNegative ? 'true' : undefined,
    })
  );
  return normalizeCurrentStocks(raw);
}

export async function fetchStockValues(range: DateRangeParams): Promise<StockValuation> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_STOCK_VALUES, buildDateQueryParams(range));
  return normalizeStockValues(raw);
}

export async function fetchProductRankings(range: DateRangeParams): Promise<ProductRankingItem[]> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_PRODUCT_RANKINGS, buildDateQueryParams(range));
  return normalizeProductRankings(raw);
}

export async function fetchProductRevenueRankings(
  range: DateRangeParams
): Promise<ProductRankingItem[]> {
  const raw = await apiGet(
    API_ENDPOINTS.REPORT_PRODUCT_REVENUE_RANKINGS,
    buildDateQueryParams(range)
  );
  return normalizeProductRankings(raw);
}

export async function fetchBatchExpired(range: DateRangeParams): Promise<BatchExpiryAlert[]> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_BATCH_EXPIRED, buildDateQueryParams(range));
  return normalizeBatchExpired(raw);
}
