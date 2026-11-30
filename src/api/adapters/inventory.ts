import {
  asRecord,
  extractArray,
  isRecord,
  pickNumber,
  pickOptionalNumber,
  pickString,
  unwrapEnvelope,
} from './common';

export interface StockItem {
  id: string;
  name: string;
  sku?: string;
  category?: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  stockValue: number;
  minStock?: number;
  maxStock?: number;
}

export interface StockValuation {
  totalCostValue: number;
  totalRetailValue: number;
  potentialMargin: number;
  totalUnits?: number;
  skuCount?: number;
  byProductId?: Record<string, number>;
}

export interface ProductRankingItem {
  id: string;
  name: string;
  category?: string;
  quantity: number;
  revenue: number;
}

export interface BatchExpiryAlert {
  id: string;
  productName: string;
  batchNumber: string;
  expiryDate: string;
  daysLeft: number;
  quantity: number;
  stockValue?: number;
  status: string;
}

export function normalizeCurrentStocks(raw: unknown): StockItem[] {
  const rows = extractArray(raw, ['stocks', 'products', 'items']);
  return rows.map((row, idx) => {
    const nestedProd = isRecord(row.product) ? row.product : null;
    const nestedUnit = isRecord(row.base_unit) ? row.base_unit : null;
    const quantity = pickNumber(row, ['total_current_stock', 'current_stock', 'quantity', 'stock_qty', 'qty']);
    const unitPrice = pickNumber(row, ['unit_price', 'unitPrice', 'cost_price', 'rate', 'mrp', 'price']);
    const stockValue = pickNumber(row, ['stock_value', 'stockValue', 'total_value', 'value'], quantity * unitPrice);
    return {
      id: nestedProd
        ? pickString(nestedProd, ['id'], `stk-${idx}`)
        : pickString(row, ['product_id', 'id', 'item_id'], `stk-${idx}`),
      name: nestedProd
        ? pickString(nestedProd, ['name', 'alias'], 'Book Item')
        : pickString(row, ['product_alias', 'alias', 'product_name', 'name', 'title'], 'Book Item'),
      sku: pickString(row, ['sku', 'product_code', 'code'], '') || undefined,
      category: pickString(row, ['category', 'group_name', 'department'], '') || undefined,
      quantity,
      unit: nestedUnit
        ? pickString(nestedUnit, ['name'], 'Pcs')
        : pickString(row, ['base_unit_name', 'unit', 'unit_name'], 'Pcs'),
      unitPrice,
      stockValue,
      minStock: pickOptionalNumber(row, ['min_stock', 'reorder_level', 'minStock']),
      maxStock: pickOptionalNumber(row, ['max_stock', 'maxStock']),
    };
  });
}

export function normalizeStockValues(raw: unknown): StockValuation {
  const unwrapped = unwrapEnvelope(raw);
  if (Array.isArray(unwrapped)) {
    const rows = unwrapped.filter(isRecord);
    const totalRetail = rows.reduce((s, r) => s + pickNumber(r, ['stock_value', 'value']), 0);
    const totalUnits = rows.reduce(
      (s, r) => s + pickNumber(r, ['total_current_stock', 'current_stock', 'quantity']),
      0
    );
    const byProductId: Record<string, number> = {};
    for (const r of rows) {
      const pid = pickString(r, ['product', 'product_id', 'id'], '');
      if (pid) {
        byProductId[pid] = pickNumber(r, ['stock_value', 'value']);
      }
    }
    return {
      totalCostValue: totalRetail,
      totalRetailValue: totalRetail,
      potentialMargin: 0,
      totalUnits,
      skuCount: rows.length,
      byProductId,
    };
  }

  const rec = asRecord(raw);
  const cost = pickNumber(rec, [
    'total_stock_cost_value',
    'total_value',
    'totalValue',
    'totalStockValue',
    'stock_value',
    'valuation',
  ]);
  const retail = pickNumber(rec, ['total_stock_retail_value', 'retail_value', 'retailValue'], cost);
  const margin = pickNumber(rec, ['potential_margin', 'potentialMargin'], Math.max(0, retail - cost));

  return {
    totalCostValue: cost,
    totalRetailValue: retail,
    potentialMargin: margin,
    totalUnits: pickOptionalNumber(rec, ['total_units', 'totalUnits', 'total_quantity']),
    skuCount: pickOptionalNumber(rec, ['sku_count', 'skuCount', 'product_count', 'total_products']),
  };
}

export function normalizeProductRankings(raw: unknown): ProductRankingItem[] {
  const rows = extractArray(raw, ['rankings', 'products', 'items']);
  return rows.map((row, idx) => ({
    id: pickString(row, ['product_id', 'product', 'id'], `rank-${idx}`),
    name: pickString(row, ['product_alias', 'alias', 'product_name', 'name', 'title'], 'Product'),
    category: pickString(row, ['category', 'group_name', 'author'], '') || undefined,
    quantity: pickNumber(row, ['total_sold_quantity', 'total_quantity', 'total_sales', 'quantity', 'sold_qty', 'qty', 'units']),
    revenue: pickNumber(row, ['total_revenue', 'revenue', 'sales_amount', 'amount']),
  }));
}

export function normalizeBatchExpired(raw: unknown): BatchExpiryAlert[] {
  const rows = extractArray(raw, ['batches', 'expiredBatches', 'items', 'alerts']);
  return rows.map((row, idx) => {
    const expiryDate = pickString(row, ['expiry_date', 'expiryDate', 'exp_date', 'Exp_date'], '');
    let daysLeft = pickOptionalNumber(row, ['days_left', 'daysLeft', 'days_to_expiry']);
    if (daysLeft === undefined && expiryDate) {
      const diffMs = new Date(expiryDate).getTime() - Date.now();
      daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    }
    const resolvedDays = daysLeft ?? 0;
    return {
      id: pickString(row, ['id', 'batch_id', 'Batch_id', 'product_id'], `batch-${idx}`),
      productName: pickString(row, ['alias', 'product_alias', 'product_name', 'Name', 'name', 'title'], 'Product'),
      batchNumber: pickString(row, ['batch_number', 'batchNo', 'batch_code', 'Batch_name'], `SKU #${pickString(row, ['product_id'], String(idx + 1))}`),
      expiryDate,
      daysLeft: resolvedDays,
      quantity: pickNumber(row, ['remaining_quantity', 'total_expired_balance', 'Balance', 'quantity', 'qty', 'stock_qty']),
      stockValue: pickOptionalNumber(row, ['stock_value', 'stockValue', 'value', 'amount']),
      status: pickString(row, ['status'], resolvedDays <= 0 ? 'Expired' : 'Expiring Soon'),
    };
  });
}
