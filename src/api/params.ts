/**
 * Centralized query parameter names matching PyERP backend API specification.
 */
export const API_PARAM_NAMES = {
  fromDate: 'from_date',
  toDate: 'to_date',
  page: 'page',
  limit: 'limit',
  customer: 'customer',
  vendor: 'vendor',
  status: 'status',
  product: 'product',
  isNegative: 'is_negative',
} as const;

export interface DateRangeParams {
  fromDate: string;
  toDate: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export function buildDateQueryParams(range?: DateRangeParams): Record<string, string> {
  if (!range) return {};
  return {
    [API_PARAM_NAMES.fromDate]: range.fromDate,
    [API_PARAM_NAMES.toDate]: range.toDate,
  };
}

export function buildQueryParams(
  entries: Record<string, string | number | boolean | undefined | null>
): Record<string, string | number | boolean> {
  const result: Record<string, string | number | boolean> = {};
  for (const [key, val] of Object.entries(entries)) {
    if (val !== undefined && val !== null && val !== '') {
      result[key] = val;
    }
  }
  return result;
}
