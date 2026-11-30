import { asRecord, extractArray, isRecord, pickNumber, pickString } from './common';

export interface TaxWiseRow {
  id: string;
  taxName: string;
  ratePercent: number;
  inputTax: number;
  outputTax: number;
  netTax: number;
}

export interface TaxReturnAdjustment {
  saleReturnTax: number;
  purchaseReturnTax: number;
  netOutputAfterReturns: number;
  netInputAfterReturns: number;
}

export interface TaxSummaryData {
  outputTax: number;
  inputTax: number;
  taxableOut: number;
  taxableIn: number;
  netLiability: number;
  filingStatus: string;
  returnsAdjustment?: TaxReturnAdjustment;
  breakdown: TaxWiseRow[];
}

export interface TaxSlabItem {
  id: string;
  slabName: string;
  ratePercent: number;
  taxAmount: number;
}

export interface TaxTransactionItem {
  id: string;
  date: string;
  referenceNo: string;
  partyName: string;
  taxableAmount: number;
  taxAmount: number;
  totalAmount: number;
}

export interface TaxDetailData {
  totalTaxable: number;
  totalTax: number;
  totalAmount: number;
  transactionCount: number;
  slabs: TaxSlabItem[];
  transactions: TaxTransactionItem[];
}

export function normalizeTaxSummary(raw: unknown): TaxSummaryData {
  const rec = asRecord(raw);
  const summaryRec = isRecord(rec.summary) ? rec.summary : rec;
  const returnsRec = isRecord(rec.returns_adjustment) ? rec.returns_adjustment : null;
  const rawBreakdown = Array.isArray(rec.tax_wise_breakdown)
    ? rec.tax_wise_breakdown.filter(isRecord)
    : [];

  const outputTax = pickNumber(summaryRec, ['total_tax_out', 'output_tax', 'outputTax', 'tax_out']);
  const inputTax = pickNumber(summaryRec, ['total_tax_in', 'input_tax', 'inputTax', 'tax_in']);
  const taxableOut = pickNumber(summaryRec, ['total_taxable_out', 'taxable_out']);
  const taxableIn = pickNumber(summaryRec, ['total_taxable_in', 'taxable_in']);
  const netLiability = pickNumber(
    summaryRec,
    ['net_tax_payable', 'net_liability', 'netLiability', 'payable_tax'],
    outputTax - inputTax
  );

  const filingStatus = pickString(
    summaryRec,
    ['status'],
    netLiability > 0 ? 'Tax Payable' : 'Input Tax Credit'
  );

  const breakdown: TaxWiseRow[] = rawBreakdown.map((row, idx) => {
    const tIn = pickNumber(row, ['total_in_tax', 'input_tax']);
    const tOut = pickNumber(row, ['total_out_tax', 'output_tax']);
    return {
      id: pickString(row, ['tax_id', 'id'], `tax-${idx}`),
      taxName: pickString(row, ['tax_name', 'title', 'name'], 'GST'),
      ratePercent: pickNumber(row, ['tax_rate', 'rate', 'rate_percent']),
      inputTax: tIn,
      outputTax: tOut,
      netTax: pickNumber(row, ['net_tax', 'net'], tOut - tIn),
    };
  });

  const returnsAdjustment: TaxReturnAdjustment | undefined = returnsRec
    ? {
        saleReturnTax: pickNumber(returnsRec, ['total_sale_return_tax']),
        purchaseReturnTax: pickNumber(returnsRec, ['total_purchase_return_tax']),
        netOutputAfterReturns: pickNumber(returnsRec, ['net_output_tax_after_returns'], outputTax),
        netInputAfterReturns: pickNumber(returnsRec, ['net_input_tax_after_returns'], inputTax),
      }
    : undefined;

  return {
    outputTax,
    inputTax,
    taxableOut,
    taxableIn,
    netLiability,
    filingStatus,
    returnsAdjustment,
    breakdown,
  };
}

export function normalizeTaxDetail(raw: unknown): TaxDetailData {
  const rec = asRecord(raw);
  const summaryRec = isRecord(rec.summary) ? rec.summary : rec;
  const rows = Array.isArray(summaryRec.tax_breakdown)
    ? summaryRec.tax_breakdown.filter(isRecord)
    : extractArray(raw, ['slabs', 'tax_rates', 'taxRates', 'items']);

  const slabs: TaxSlabItem[] = rows.map((row, idx) => ({
    id: pickString(row, ['tax_id', 'id', 'slab_id'], `tax-${idx}`),
    slabName: pickString(row, ['tax_name', 'slab_name', 'slabName', 'title', 'name'], 'GST'),
    ratePercent: pickNumber(row, ['tax_rate', 'rate_percent', 'ratePercent', 'rate']),
    taxAmount: pickNumber(row, ['tax_amount', 'total_tax', 'totalTax', 'gst_amount', 'amount']),
  }));

  const rawTxns = Array.isArray(rec.transactions) ? rec.transactions.filter(isRecord) : [];
  const transactions: TaxTransactionItem[] = rawTxns.map((txn, idx) => {
    const partyRec = isRecord(txn.vendor)
      ? txn.vendor
      : isRecord(txn.customer)
        ? txn.customer
        : null;
    const invoiceVal = txn.invoice ?? txn.voucher_number ?? txn.id;
    const referenceNo =
      invoiceVal !== undefined && invoiceVal !== null && String(invoiceVal).trim() !== ''
        ? `#${String(invoiceVal)}`
        : `TXN-${idx + 1}`;
    const taxableAmount = pickNumber(txn, ['taxable_amount', 'subtotal']);
    const taxAmount = pickNumber(txn, ['tax_amount', 'total_tax']);
    return {
      id: pickString(txn, ['id'], `txn-${idx}`),
      date: pickString(txn, ['date'], ''),
      referenceNo,
      partyName: partyRec
        ? pickString(partyRec, ['name'], 'Walk-in / Party')
        : pickString(txn, ['vendor_name', 'customer_name', 'party_name'], 'Walk-in / Party'),
      taxableAmount,
      taxAmount,
      totalAmount: pickNumber(txn, ['total_amount', 'amount'], taxableAmount + taxAmount),
    };
  });

  const calcTax = slabs.reduce((s, r) => s + r.taxAmount, 0);
  const totalTaxable = pickNumber(summaryRec, ['total_taxable_amount', 'total_taxable', 'taxable_amount']);
  const totalTax = pickNumber(summaryRec, ['total_tax_out', 'total_tax_in', 'total_tax', 'tax_amount'], calcTax);

  return {
    totalTaxable,
    totalTax,
    totalAmount: pickNumber(summaryRec, ['total_amount'], totalTaxable + totalTax),
    transactionCount: pickNumber(summaryRec, ['total_transactions'], transactions.length),
    slabs,
    transactions,
  };
}
