import {
  asRecord,
  extractArray,
  isRecord,
  pickNumber,
  pickOptionalNumber,
  pickString,
  toNumber,
} from './common';

export interface KpiMetric {
  value: number;
  changePercent?: number;
  subtitle?: string;
}

export interface SaleOverviewPoint {
  monthKey: string;
  label: string;
  totalSales: number;
  unitsSold: number;
  totalAmount: number;
}

export interface BestSellingProduct {
  productId: string;
  alias: string;
  description?: string;
  totalSoldQuantity: number;
  totalRevenue: number;
  percentage?: string;
  percentageValue?: number;
}

export interface RecentSaleLineItem {
  productId: string;
  productAlias: string;
  quantity: number;
  unitName: string;
  price: number;
  total: number;
}

export interface RecentTransaction {
  id: string;
  invoice: string;
  voucherNumber: string;
  date: string;
  partyName: string;
  amount: number;
  status: string;
  paymentMode?: string;
  details: RecentSaleLineItem[];
}

export function normalizeKpiMetric(raw: unknown, valueKeys: string[]): KpiMetric {
  if (typeof raw === 'number' || typeof raw === 'string') {
    return { value: toNumber(raw) };
  }
  const rec = asRecord(raw);
  const value = pickNumber(rec, [
    ...valueKeys,
    'revenue',
    'total_sale_count',
    'total_purchase_count',
    'total_purchase',
    'total_sales',
    'total_purchases',
    'customer_count',
    'new_customers_last_30_days',
    'new_customer_count',
    'amount',
    'total',
    'count',
    'value',
  ]);
  const changePercent = pickOptionalNumber(rec, [
    'changePercent',
    'change_percent',
    'growthPercent',
    'growth_percent',
    'growth',
  ]);
  const todayCount = pickOptionalNumber(rec, ['today_sale_count', 'today_purchase_count', 'today_count']);
  const subtitle =
    todayCount !== undefined
      ? `Today: ${todayCount}`
      : pickString(rec, ['subtitle', 'periodLabel', 'note'], '') || undefined;

  return { value, changePercent, subtitle };
}

export function normalizeSaleOverview(raw: unknown): SaleOverviewPoint[] {
  const rec = asRecord(raw);
  if (!Array.isArray(raw) && Object.keys(rec).length > 0 && !('items' in rec) && !('data' in rec)) {
    return Object.entries(rec)
      .filter(([, val]) => isRecord(val))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([monthKey, val]) => {
        const row = val as Record<string, unknown>;
        const monthName = pickString(row, ['Month', 'month', 'label'], monthKey);
        return {
          monthKey,
          label: monthName.slice(0, 3),
          totalSales: pickNumber(row, ['total_sales', 'totalSales', 'count']),
          unitsSold: pickNumber(row, ['total_product_saled', 'total_product_sold', 'units']),
          totalAmount: pickNumber(row, ['total_amount', 'totalAmount', 'sales', 'amount']),
        };
      });
  }

  const rows = extractArray(raw, ['points', 'series', 'chartData', 'overview']);
  return rows.map((row, idx) => ({
    monthKey: pickString(row, ['monthKey', 'period', 'date'], `m-${idx}`),
    label: pickString(row, ['Month', 'month', 'label', 'dateLabel'], `P${idx + 1}`).slice(0, 5),
    totalSales: pickNumber(row, ['total_sales', 'totalSales', 'orders', 'count']),
    unitsSold: pickNumber(row, ['total_product_saled', 'total_product_sold', 'units']),
    totalAmount: pickNumber(row, ['total_amount', 'totalAmount', 'sales', 'totalSales', 'amount']),
  }));
}

export function normalizeBestSellingProducts(raw: unknown): BestSellingProduct[] {
  const rows = extractArray(raw, ['best_selling_products', 'products', 'bestSellers', 'topProducts']);
  return rows.map((row, idx) => {
    const alias = pickString(row, ['product_alias', 'alias', 'name', 'productName', 'title'], 'Untitled Book');
    const description = pickString(row, ['product_description', 'description'], '') || undefined;
    const rawPct = pickString(row, ['percentage', 'share', 'percent'], '');
    const parsedPct = rawPct ? Number.parseFloat(rawPct.replace('%', '').trim()) : Number.NaN;
    return {
      productId: pickString(row, ['product_id', 'productId', 'id'], `prod-${idx}`),
      alias,
      description,
      totalSoldQuantity: pickNumber(row, ['total_qty', 'total_sold_quantity', 'quantity', 'qty', 'soldQty']),
      totalRevenue: pickNumber(row, ['total_revenue', 'revenue', 'salesAmount', 'amount']),
      percentage: rawPct || undefined,
      percentageValue: Number.isFinite(parsedPct) ? parsedPct : undefined,
    };
  });
}

export function normalizeRecentTransactions(
  raw: unknown,
  kind: 'sale' | 'purchase'
): RecentTransaction[] {
  const rows = extractArray(raw, [
    kind === 'sale' ? 'recent_sales' : 'recent_purchase',
    kind === 'sale' ? 'sales' : 'purchases',
    'invoices',
    'items',
  ]);
  return rows.map((row, idx) => {
    const rawDetails = Array.isArray(row.details) ? row.details : [];
    const details: RecentSaleLineItem[] = rawDetails.filter(isRecord).map((d, j) => ({
      productId: pickString(d, ['product_id', 'productId', 'product'], `item-${j}`),
      productAlias: pickString(d, ['product_alias', 'alias', 'product_description', 'name'], 'Item'),
      quantity: pickNumber(d, ['quantity', 'qty']),
      unitName: pickString(d, ['unit_name', 'unit'], 'Pcs'),
      price: pickNumber(d, ['price', 'rate']),
      total: pickNumber(d, ['total', 'amount']),
    }));

    return {
      id: pickString(row, [kind === 'sale' ? 'sale_id' : 'purchase_id', 'id', 'invoice'], `${kind}-${idx}`),
      invoice: pickString(row, ['invoice', 'invoiceNo', 'invoice_no', 'billNo'], `${kind.toUpperCase()}-${idx + 1}`),
      voucherNumber: pickString(row, ['voucher_number', 'voucherNo'], ''),
      date: pickString(row, ['date', 'invoiceDate', 'billDate', 'created_at'], ''),
      partyName: pickString(
        row,
        kind === 'sale'
          ? ['customer', 'customer_name', 'customerName', 'partyName']
          : ['vendor', 'vendor_name', 'vendorName', 'supplier_name', 'supplierName', 'partyName'],
        kind === 'sale' ? 'Walk-in Customer' : 'Vendor'
      ),
      amount: pickNumber(row, ['amount', 'total_amount', 'netAmount', 'grandTotal']),
      status: pickString(row, ['status'], kind === 'sale' ? 'Completed' : 'Received'),
      paymentMode: pickString(row, ['paymentMode', 'payment_mode', 'mode'], '') || undefined,
      details,
    };
  });
}
