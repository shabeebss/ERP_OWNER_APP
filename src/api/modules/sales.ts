import { addDays, format, isValid, parseISO } from 'date-fns';
import { apiGet, apiPost } from '@/api/client';
import { API_ENDPOINTS } from '@/api/endpoints';
import { API_PARAM_NAMES, buildDateQueryParams, buildQueryParams, DateRangeParams } from '@/api/params';
import {
  CustomerSalesHistory,
  DiscountReportItem,
  GroupWiseItem,
  normalizeCustomerSalesHistory,
  normalizeDiscountReport,
  normalizeGroupWise,
  normalizeReturnsSummary,
  normalizeSaleReturns,
  normalizeSalesOrders,
  normalizeSettlements,
  normalizeTradeSummary,
  ReturnSummary,
  SaleReturnRequest,
  SalesOrderItem,
  SettlementSlice,
  TradeSummary,
} from '@/api/adapters/sales';

export async function fetchSalesSummary(range: DateRangeParams): Promise<TradeSummary> {
  // PyERP SaleSummary uses date__range on DateTimeField against YYYY-MM-DD dates,
  // excluding entries on to_date after 00:00:00 unless upper bound is bumped by 1 day.
  const parsedTo = parseISO(range.toDate);
  const adjustedTo = isValid(parsedTo) ? format(addDays(parsedTo, 1), 'yyyy-MM-dd') : range.toDate;
  const raw = await apiGet(
    API_ENDPOINTS.REPORT_SALES_SUMMARY,
    buildDateQueryParams({ fromDate: range.fromDate, toDate: adjustedTo })
  );
  return normalizeTradeSummary(raw);
}

export async function fetchSalesSettlement(range: DateRangeParams): Promise<SettlementSlice[]> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_SALES_SETTLEMENT, buildDateQueryParams(range));
  return normalizeSettlements(raw);
}

export async function fetchPurchasesSummary(range: DateRangeParams): Promise<TradeSummary> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_PURCHASES_SUMMARY, buildDateQueryParams(range));
  return normalizeTradeSummary(raw);
}

export async function fetchPurchasesSettlement(range: DateRangeParams): Promise<SettlementSlice[]> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_PURCHASES_SETTLEMENT, buildDateQueryParams(range));
  return normalizeSettlements(raw);
}

export async function fetchSaleReturnsSummary(range: DateRangeParams): Promise<ReturnSummary> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_SALE_RETURNS_SUMMARY, buildDateQueryParams(range));
  return normalizeReturnsSummary(raw);
}

export async function fetchPurchaseReturnsSummary(range: DateRangeParams): Promise<ReturnSummary> {
  const raw = await apiGet(
    API_ENDPOINTS.REPORT_PURCHASE_RETURNS_SUMMARY,
    buildDateQueryParams(range)
  );
  return normalizeReturnsSummary(raw);
}

export async function fetchGroupWiseSale(range: DateRangeParams): Promise<GroupWiseItem[]> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_GROUP_WISE_SALE, buildDateQueryParams(range));
  return normalizeGroupWise(raw);
}

export async function fetchGroupWisePurchase(range: DateRangeParams): Promise<GroupWiseItem[]> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_GROUP_WISE_PURCHASE, buildDateQueryParams(range));
  return normalizeGroupWise(raw);
}

export async function fetchDiscountsReport(range: DateRangeParams): Promise<DiscountReportItem[]> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_DISCOUNTS, buildDateQueryParams(range));
  return normalizeDiscountReport(raw);
}

export async function fetchSalesOrders(status?: string): Promise<SalesOrderItem[]> {
  const raw = await apiGet(
    API_ENDPOINTS.TRANSACTION_SALES_ORDERS,
    buildQueryParams({ [API_PARAM_NAMES.status]: status })
  );
  return normalizeSalesOrders(raw);
}

export async function updateSalesOrdersStatus(orderIds: number[]): Promise<unknown> {
  return apiPost(API_ENDPOINTS.TRANSACTION_SALE_ORDERS_UPDATE_STATUS, { order_ids: orderIds });
}

export async function fetchCustomerSalesHistory(
  customerId: number | string
): Promise<CustomerSalesHistory> {
  const raw = await apiGet(`${API_ENDPOINTS.REPORT_SALE_BY_CUSTOMER}/${customerId}`);
  return normalizeCustomerSalesHistory(raw);
}

export async function fetchSaleReturns(): Promise<SaleReturnRequest[]> {
  const raw = await apiGet(API_ENDPOINTS.PRODUCT_SALE_RETURN_REQUESTS);
  return normalizeSaleReturns(raw);
}

export async function approveSaleReturn(requestId: number): Promise<unknown> {
  return apiPost(API_ENDPOINTS.TRANSACTION_SALE_RETURN_APPROVE, { request_id: requestId });
}

export async function rejectSaleReturn(requestId: number, reason: string): Promise<unknown> {
  return apiPost(API_ENDPOINTS.TRANSACTION_SALE_RETURN_REJECT, { request_id: requestId, reason });
}
