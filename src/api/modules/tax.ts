import { apiGet } from '@/api/client';
import { API_ENDPOINTS } from '@/api/endpoints';
import { buildDateQueryParams, DateRangeParams } from '@/api/params';
import {
  normalizeTaxDetail,
  normalizeTaxSummary,
  TaxDetailData,
  TaxSummaryData,
} from '@/api/adapters/tax';

export async function fetchTaxSummary(range: DateRangeParams): Promise<TaxSummaryData> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_TAX_FILE, buildDateQueryParams(range));
  return normalizeTaxSummary(raw);
}

export async function fetchTaxIn(range: DateRangeParams): Promise<TaxDetailData> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_TAX_IN, buildDateQueryParams(range));
  return normalizeTaxDetail(raw);
}

export async function fetchTaxOut(range: DateRangeParams): Promise<TaxDetailData> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_TAX_OUT, buildDateQueryParams(range));
  return normalizeTaxDetail(raw);
}
