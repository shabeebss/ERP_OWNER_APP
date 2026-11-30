import {
  asRecord,
  extractArray,
  isRecord,
  pickNumber,
  pickOptionalNumber,
  pickString,
  unwrapEnvelope,
} from './common';

export interface TradeSummary {
  totalAmount: number;
  count: number;
  averageValue: number;
  taxAmount?: number;
  discountAmount?: number;
  netAmount?: number;
}

export interface SettlementSlice {
  id: string;
  mode: string;
  amount: number;
  count?: number;
  percentage?: number;
}

export interface GroupWiseItem {
  id: string;
  groupName: string;
  amount: number;
  quantity?: number;
  productCount?: number;
  sharePercent?: number;
}

export interface ReturnSummary {
  totalAmount: number;
  count: number;
  items: Array<{
    id: string;
    referenceNo: string;
    partyName: string;
    date: string;
    reason?: string;
    amount: number;
  }>;
}

export interface DiscountReportItem {
  id: string;
  invoiceNo: string;
  customerName: string;
  date: string;
  billAmount: number;
  discountAmount: number;
  discountPercent?: number;
  approvedBy?: string;
}

export interface SalesOrderItem {
  id: number;
  orderNumber: string;
  date: string;
  customerId: number;
  amount: number;
  status: string;
  details: Array<{ productId: string; quantity: number; price: number; total: number }>;
}

export interface CustomerSalesHistory {
  customerId: number;
  customerName: string;
  totalSalesCount: number;
  totalPurchasedAmount: number;
  invoices: Array<{ invoice: string; date: string; amount: number }>;
}

export interface SaleReturnRequest {
  id: number;
  saleId: number;
  customerName: string;
  returnDate: string;
  refundAmount: number;
  reason: string;
  status: string;
}

export function normalizeTradeSummary(raw: unknown): TradeSummary {
  const unwrapped = unwrapEnvelope(raw);

  // PyERP /Reports/purchases/summary and /Reports/sales/summary return an array of daily rows:
  // [{ day: "2026-11-27", total_purchase: 13240.0 }] or { data: [{ day: "...", total_sale: 5000.0 }] }
  if (Array.isArray(unwrapped)) {
    const rows = unwrapped.filter(isRecord);
    const totalAmount = rows.reduce(
      (s, row) =>
        s +
        pickNumber(row, [
          'total_purchase',
          'total_sale',
          'total_amount',
          'totalAmount',
          'amount',
          'total',
        ]),
      0
    );
    const count = rows.reduce(
      (s, row) => s + pickNumber(row, ['count', 'bill_count', 'invoice_count'], 1),
      0
    );
    return {
      totalAmount,
      count,
      averageValue: count > 0 ? totalAmount / count : 0,
    };
  }

  const rec = asRecord(raw);
  const totalAmount = pickNumber(rec, [
    'total_amount',
    'totalAmount',
    'total_sales',
    'totalSales',
    'total_purchases',
    'total_purchase',
    'totalPurchases',
    'gross_amount',
    'net_total',
    'amount',
    'total',
  ]);
  const count = pickNumber(rec, [
    'count',
    'total_count',
    'invoice_count',
    'invoiceCount',
    'bill_count',
    'billCount',
    'orders',
  ]);
  const averageValue = pickNumber(
    rec,
    ['average_value', 'averageValue', 'avg_bill_value', 'average'],
    count > 0 ? totalAmount / count : 0
  );

  return {
    totalAmount,
    count,
    averageValue,
    taxAmount: pickOptionalNumber(rec, ['tax_amount', 'taxAmount', 'total_tax', 'gst_amount']),
    discountAmount: pickOptionalNumber(rec, ['discount_amount', 'discountAmount', 'total_discount']),
    netAmount: pickOptionalNumber(rec, ['net_amount', 'netAmount', 'net_sales']),
  };
}

export function normalizeSettlements(raw: unknown): SettlementSlice[] {
  const rows = extractArray(raw, ['settlements', 'modes', 'breakdown', 'payments']);

  // PyERP returns daily objects: { date, cash_total, bank_total, sundry_creditor_total / sundry_debtor_total }
  const isDailyBucketShape =
    rows.length > 0 &&
    rows.some(
      (r) =>
        'cash_total' in r ||
        'bank_total' in r ||
        'sundry_creditor_total' in r ||
        'sundry_debtor_total' in r
    );

  if (isDailyBucketShape) {
    let cashSum = 0;
    let bankSum = 0;
    let creditorSum = 0;
    let debtorSum = 0;

    for (const r of rows) {
      cashSum += pickNumber(r, ['cash_total']);
      bankSum += pickNumber(r, ['bank_total']);
      creditorSum += pickNumber(r, ['sundry_creditor_total']);
      debtorSum += pickNumber(r, ['sundry_debtor_total']);
    }

    const slices: SettlementSlice[] = [];
    if (cashSum > 0) slices.push({ id: 'cash', mode: 'Cash', amount: cashSum });
    if (bankSum > 0) slices.push({ id: 'bank', mode: 'Bank / UPI', amount: bankSum });
    if (creditorSum > 0) slices.push({ id: 'creditors', mode: 'Credit (Vendors)', amount: creditorSum });
    if (debtorSum > 0) slices.push({ id: 'debtors', mode: 'Credit (Debtors)', amount: debtorSum });

    const total = slices.reduce((s, sl) => s + sl.amount, 0);
    return slices.map((sl) => ({
      ...sl,
      percentage: total > 0 ? (sl.amount / total) * 100 : 0,
    }));
  }

  const total = rows.reduce(
    (s, r) => s + pickNumber(r, ['amount', 'total_amount', 'totalAmount', 'total', 'value']),
    0
  );

  return rows.map((row, idx) => {
    const amount = pickNumber(row, ['amount', 'total_amount', 'totalAmount', 'total', 'value']);
    return {
      id: pickString(row, ['id', 'mode_id', 'modeId'], `settle-${idx}`),
      mode: pickString(
        row,
        ['mode', 'payment_mode', 'paymentMode', 'settlement_mode', 'name', 'type'],
        'Other'
      ),
      amount,
      count: pickOptionalNumber(row, ['count', 'bill_count', 'billCount', 'transactions']),
      percentage:
        pickOptionalNumber(row, ['percentage', 'share', 'percent']) ??
        (total > 0 ? (amount / total) * 100 : 0),
    };
  });
}

export function normalizeGroupWise(raw: unknown): GroupWiseItem[] {
  const rows = extractArray(raw, ['groups', 'categories', 'items']);

  // PyERP /Reports/group-wise-sale & /Reports/group-wise-purchase return:
  // { from_date, to_date, data: { "2026-11-27": [ { product_group_id, product_group_name, total_products, total_quantity, total_amount } ] } }
  const unwrapped = unwrapEnvelope(raw);
  const dateBuckets =
    isRecord(raw) && isRecord(raw.data)
      ? raw.data
      : isRecord(unwrapped)
        ? unwrapped
        : null;

  if (rows.length === 0 && dateBuckets) {
    const agg = new Map<
      string,
      { id: string; groupName: string; amount: number; quantity: number; productCount: number }
    >();
    for (const dayArr of Object.values(dateBuckets)) {
      if (!Array.isArray(dayArr)) continue;
      for (const item of dayArr) {
        if (!isRecord(item)) continue;
        const id = pickString(item, ['product_group_id', 'group_id', 'id'], 'grp');
        const groupName = pickString(
          item,
          ['product_group_name', 'group_name', 'category_name', 'name'],
          'Uncategorized'
        );
        const amount = pickNumber(item, ['total_amount', 'amount', 'sales', 'purchases']);
        const quantity = pickNumber(item, ['total_quantity', 'quantity', 'qty']);
        const productCount = pickNumber(item, ['total_products', 'product_count', 'products']);
        const existing = agg.get(id);
        if (existing) {
          existing.amount += amount;
          existing.quantity += quantity;
          existing.productCount += productCount;
        } else {
          agg.set(id, { id, groupName, amount, quantity, productCount });
        }
      }
    }
    const merged = Array.from(agg.values());
    const total = merged.reduce((s, m) => s + m.amount, 0);
    return merged
      .map((m) => ({
        id: m.id,
        groupName: m.groupName,
        amount: m.amount,
        quantity: m.quantity,
        productCount: m.productCount > 0 ? m.productCount : undefined,
        sharePercent: total > 0 ? (m.amount / total) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount);
  }

  const total = rows.reduce(
    (s, r) => s + pickNumber(r, ['amount', 'total_amount', 'totalAmount', 'sales', 'value']),
    0
  );

  return rows
    .map((row, idx) => {
      const amount = pickNumber(row, [
        'amount',
        'total_amount',
        'totalAmount',
        'sales',
        'purchases',
        'value',
      ]);
      return {
        id: pickString(row, ['id', 'product_group_id', 'group_id', 'groupId', 'category_id'], `grp-${idx}`),
        groupName: pickString(
          row,
          ['product_group_name', 'group_name', 'groupName', 'category_name', 'categoryName', 'name', 'group'],
          'Uncategorized'
        ),
        amount,
        quantity: pickOptionalNumber(row, ['total_quantity', 'quantity', 'qty', 'units']),
        sharePercent:
          pickOptionalNumber(row, ['share_percent', 'sharePercent', 'percentage']) ??
          (total > 0 ? (amount / total) * 100 : 0),
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

export function normalizeReturnsSummary(raw: unknown): ReturnSummary {
  const rec = asRecord(raw);
  const rows = extractArray(raw, ['returns', 'items', 'records']);
  const items = rows.map((row, idx) => ({
    id: pickString(row, ['id', 'return_id', 'returnId', 'day'], `ret-${idx}`),
    referenceNo: pickString(
      row,
      ['return_no', 'returnNo', 'voucher_no', 'voucherNo', 'invoice_no', 'credit_note_no', 'day'],
      `RET-${idx + 1}`
    ),
    partyName: pickString(
      row,
      ['party_name', 'partyName', 'customer_name', 'customerName', 'supplier_name', 'ledger_name'],
      'day' in row ? 'Daily Return Total' : 'Party'
    ),
    date: pickString(row, ['date', 'return_date', 'returnDate', 'voucher_date', 'day'], ''),
    reason: pickString(row, ['reason', 'remarks', 'narration'], '') || undefined,
    amount: pickNumber(row, [
      'total_purchase_returns',
      'total_sale_return',
      'amount',
      'total_amount',
      'totalAmount',
      'refund_amount',
      'net_amount',
    ]),
  }));

  const calcTotal = items.reduce((s, it) => s + it.amount, 0);
  return {
    totalAmount: pickNumber(rec, ['total_amount', 'totalAmount', 'total_return_amount', 'amount'], calcTotal),
    count: pickNumber(rec, ['count', 'total_count', 'return_count'], items.length),
    items,
  };
}

export function normalizeDiscountReport(raw: unknown): DiscountReportItem[] {
  const rows = extractArray(raw, ['discounts', 'items', 'bills']);
  return rows.map((row, idx) => {
    const voucherType = isRecord(row.voucher_type) ? row.voucher_type : null;
    return {
      id: pickString(row, ['id', 'discount_id', 'discountId', 'invoice_id', 'voucher_number'], `disc-${idx}`),
      invoiceNo: pickString(
        row,
        ['invoice_no', 'invoiceNo', 'bill_no', 'voucher_no', 'voucher_number'],
        `INV-${idx + 1}`
      ),
      customerName: pickString(
        row,
        ['customer_name', 'customerName', 'party_name', 'ledger_name'],
        voucherType ? pickString(voucherType, ['name'], 'Bill Voucher') : 'Customer'
      ),
      date: pickString(row, ['date', 'invoice_date', 'invoiceDate', 'bill_date'], ''),
      billAmount: pickNumber(row, ['bill_amount', 'billAmount', 'gross_amount', 'total_amount', 'total_price']),
      discountAmount: pickNumber(row, ['discount_amount', 'discountAmount', 'total_discount', 'discount', 'amount']),
      discountPercent: pickOptionalNumber(row, ['discount_percent', 'discountPercent', 'percentage']),
      approvedBy: pickString(row, ['approved_by', 'approvedBy', 'cashier_name', 'user_name'], '') || undefined,
    };
  });
}

export function normalizeSalesOrders(raw: unknown): SalesOrderItem[] {
  const rows = extractArray(raw, ['results', 'orders', 'items']);
  return rows.map((row, idx) => {
    const rawDetails = Array.isArray(row.details) ? row.details : [];
    const details = rawDetails.filter(isRecord).map((d, j) => ({
      productId: pickString(d, ['product', 'product_id'], `p-${j}`),
      quantity: pickNumber(d, ['quantity', 'qty']),
      price: pickNumber(d, ['price', 'rate']),
      total: pickNumber(d, ['total', 'amount']),
    }));
    return {
      id: pickNumber(row, ['id'], idx + 1),
      orderNumber: pickString(row, ['order_number', 'orderNo'], `SO-${idx + 1}`),
      date: pickString(row, ['date', 'created_at'], ''),
      customerId: pickNumber(row, ['customer', 'customer_id']),
      amount: pickNumber(row, ['amount', 'total_amount']),
      status: pickString(row, ['status'], 'Pending'),
      details,
    };
  });
}

export function normalizeCustomerSalesHistory(raw: unknown): CustomerSalesHistory {
  const rec = asRecord(raw);
  const invRaw = Array.isArray(rec.sales)
    ? rec.sales
    : Array.isArray(rec.invoices)
      ? rec.invoices
      : [];
  const invoices = invRaw.filter(isRecord).map((inv, idx) => {
    const refVal = inv.invoice ?? inv.voucher_number ?? inv.id;
    return {
      invoice:
        refVal !== undefined && refVal !== null && String(refVal).trim() !== ''
          ? String(refVal)
          : `INV-${idx + 1}`,
      date: pickString(inv, ['date'], ''),
      amount: pickNumber(inv, ['amount', 'total']),
    };
  });
  const totalAmt = invoices.reduce((s, inv) => s + inv.amount, 0);
  return {
    customerId: pickNumber(rec, ['customer_id', 'id']),
    customerName: pickString(rec, ['customer_name', 'name'], 'Customer'),
    totalSalesCount: pickNumber(rec, ['total_sales_count', 'sales_count'], invoices.length),
    totalPurchasedAmount: pickNumber(rec, ['total_purchased_amount', 'total_amount'], totalAmt),
    invoices,
  };
}

export function normalizeSaleReturns(raw: unknown): SaleReturnRequest[] {
  const rows = extractArray(raw, ['results', 'returns', 'items']);
  return rows.map((row, idx) => {
    const saleRec = isRecord(row.sale) ? row.sale : null;
    const custRec = saleRec && isRecord(saleRec.customer_details) ? saleRec.customer_details : null;
    return {
      id: pickNumber(row, ['id'], idx + 1),
      saleId: saleRec
        ? pickNumber(saleRec, ['id', 'invoice'])
        : pickNumber(row, ['sale_id', 'invoice_id']),
      customerName: custRec
        ? pickString(custRec, ['name'], 'Customer')
        : pickString(row, ['customer_name', 'customer'], 'Customer'),
      returnDate: pickString(
        row,
        ['created_at', 'return_date', 'date'],
        saleRec ? pickString(saleRec, ['date'], '') : ''
      ),
      refundAmount: saleRec
        ? pickNumber(saleRec, ['amount', 'total'])
        : pickNumber(row, ['refund_amount', 'amount']),
      reason: pickString(row, ['reason', 'remarks'], '—'),
      status: pickString(row, ['status'], 'pending'),
    };
  });
}
