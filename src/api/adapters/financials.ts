import {
  asRecord,
  extractArray,
  isRecord,
  pickNumber,
  pickOptionalNumber,
  pickString,
  UnknownRecord,
} from './common';

export interface PnLLineItem {
  id: string;
  name: string;
  amount: number;
  children?: PnLLineItem[];
}

export interface TradingPnLData {
  totalIncome: number;
  totalExpense: number;
  grossProfit: number;
  netProfit: number;
  incomeGroups: PnLLineItem[];
  expenseGroups: PnLLineItem[];
}

export interface BalanceSheetGroup {
  id: string;
  name: string;
  total: number;
  items: Array<{ id: string; name: string; amount: number }>;
}

export interface BalanceSheetData {
  totalAssets: number;
  totalLiabilities: number;
  capitalEquity: number;
  assets: BalanceSheetGroup[];
  liabilities: BalanceSheetGroup[];
}

export interface TrialBalanceRow {
  id: string;
  accountName: string;
  groupName?: string;
  debit: number;
  credit: number;
}

export interface TrialBalanceData {
  rows: TrialBalanceRow[];
  totalDebit: number;
  totalCredit: number;
  isBalanced: boolean;
}

export interface FlowPoint {
  label: string;
  inflow: number;
  outflow: number;
}

export interface FlowTransaction {
  id: string;
  date: string;
  particulars: string;
  voucherNo?: string;
  type: 'inflow' | 'outflow';
  amount: number;
  balance?: number;
}

export interface CashBankFlowData {
  openingBalance: number;
  totalInflow: number;
  totalOutflow: number;
  closingBalance: number;
  series: FlowPoint[];
  transactions: FlowTransaction[];
}

export interface SundryDebtor {
  customerId: number;
  customerName: string;
  phone?: string;
  outstandingBalance: number;
  creditLimit?: number;
  overdueDays?: number;
  agingBucket?: string;
  lastPaymentDate?: string;
}

export interface SundryDebtorsData {
  totalReceivable: number;
  debtors: SundryDebtor[];
}

export interface LedgerPosting {
  id: string;
  date: string;
  voucherNo: string;
  voucherType: string;
  ledgerName: string;
  particulars: string;
  debit: number;
  credit: number;
}

function mapLineItems(arr: unknown): PnLLineItem[] {
  if (!Array.isArray(arr)) return [];
  return arr.filter(isRecord).map((row, idx) => {
    const nested = row.children ?? row.items ?? row.subGroups ?? row.accounts;
    return {
      id: pickString(row, ['id', 'ledger_id', 'groupId', 'ledgerId'], `line-${idx}`),
      name: pickString(row, ['name', 'ledger_name', 'groupName', 'ledgerName', 'accountName', 'title'], 'Item'),
      amount: pickNumber(row, ['amount', 'net_income', 'net_expense', 'balance', 'total', 'value']),
      children: Array.isArray(nested) ? mapLineItems(nested) : undefined,
    };
  });
}

export function normalizeTradingPnL(raw: unknown): TradingPnLData {
  const rec = asRecord(raw);
  const incomeGroups = mapLineItems(rec.income_ledgers ?? rec.incomeGroups ?? rec.income ?? rec.incomes);
  const expenseGroups = mapLineItems(rec.expense_ledgers ?? rec.expenseGroups ?? rec.expenses ?? rec.expense);

  const calcIncome = incomeGroups.reduce((s, x) => s + x.amount, 0);
  const calcExpense = expenseGroups.reduce((s, x) => s + x.amount, 0);

  const totalIncome = pickNumber(
    rec,
    ['total_income', 'totalIncome', 'grossIncome', 'totalRevenue'],
    calcIncome
  );
  const totalExpense = pickNumber(
    rec,
    ['total_expense', 'totalExpense', 'totalExpenses'],
    calcExpense
  );

  let derivedResult = totalIncome - totalExpense;
  if (isRecord(rec.trading_result)) {
    const rAmt = pickNumber(rec.trading_result, ['amount']);
    const rType = pickString(rec.trading_result, ['type'], '').toLowerCase();
    derivedResult = rType === 'loss' ? -Math.abs(rAmt) : rAmt;
  }

  const grossProfit = pickNumber(
    rec,
    ['gross_profit', 'grossProfit', 'grossMargin'],
    derivedResult
  );
  const netProfit = pickNumber(
    rec,
    ['net_profit', 'netProfit', 'netProfitLoss', 'netIncome'],
    derivedResult
  );

  return { totalIncome, totalExpense, grossProfit, netProfit, incomeGroups, expenseGroups };
}

function mapBSGroups(raw: unknown, side: 'asset' | 'liability'): BalanceSheetGroup[] {
  if (!Array.isArray(raw)) return [];
  const rows = raw.filter(isRecord);

  // Detect PyERP flat ledger rows: { id, name, group, opening_balance, debit, credit }
  const isFlatLedgers =
    rows.length > 0 && rows.some((r) => 'debit' in r || 'credit' in r || typeof r.group === 'string');

  if (isFlatLedgers) {
    const grouped = new Map<string, Array<{ id: string; name: string; amount: number }>>();
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const grp = pickString(r, ['group', 'group_name', 'category'], side === 'asset' ? 'Assets' : 'Liabilities');
      const debit = pickNumber(r, ['debit']);
      const credit = pickNumber(r, ['credit']);
      const amount = pickNumber(
        r,
        ['amount', 'balance'],
        side === 'asset' ? Math.abs(debit - credit) : Math.abs(credit - debit)
      );
      const list = grouped.get(grp) ?? [];
      list.push({
        id: pickString(r, ['id', 'ledger_id'], `bs-${side}-${i}`),
        name: pickString(r, ['name', 'ledger_name'], 'Account'),
        amount,
      });
      grouped.set(grp, list);
    }

    return Array.from(grouped.entries()).map(([grpName, items], idx) => ({
      id: `bs-${side}-grp-${idx}`,
      name: grpName,
      total: items.reduce((s, it) => s + it.amount, 0),
      items,
    }));
  }

  return rows.map((row, idx) => {
    const rawItems = row.items ?? row.accounts ?? row.ledgers ?? row.children;
    const items = Array.isArray(rawItems)
      ? rawItems.filter(isRecord).map((item, j) => ({
          id: pickString(item, ['id', 'ledgerId'], `bs-${idx}-${j}`),
          name: pickString(item, ['name', 'ledgerName', 'accountName'], 'Account'),
          amount: pickNumber(item, ['amount', 'balance', 'closingBalance', 'value']),
        }))
      : [];
    const itemsSum = items.reduce((s, it) => s + it.amount, 0);
    return {
      id: pickString(row, ['id', 'groupId'], `bs-grp-${idx}`),
      name: pickString(row, ['name', 'groupName', 'category'], 'Group'),
      total: pickNumber(row, ['total', 'amount', 'balance'], itemsSum),
      items,
    };
  });
}

export function normalizeBalanceSheet(raw: unknown): BalanceSheetData {
  const rec = asRecord(raw);
  const assets = mapBSGroups(rec.assets ?? rec.Assets ?? rec.assetGroups, 'asset');
  const liabilities = mapBSGroups(
    rec.liabilities ?? rec.Liabilities ?? rec.liabilitiesAndEquity ?? rec.liabilityGroups,
    'liability'
  );

  const totalAssets = pickNumber(
    rec,
    ['total_assets', 'totalAssets', 'assetsTotal'],
    assets.reduce((s, g) => s + g.total, 0)
  );
  const totalLiabilities = pickNumber(
    rec,
    ['total_liabilities', 'totalLiabilities', 'liabilitiesTotal'],
    liabilities.reduce((s, g) => s + g.total, 0)
  );

  let derivedEquity = totalAssets - totalLiabilities;
  const capGroup = liabilities.find((g) => g.name.toLowerCase().includes('capital'));
  if (capGroup) {
    derivedEquity = capGroup.total;
  }
  if (isRecord(rec.trading_profit_loss)) {
    const plAmt = pickNumber(rec.trading_profit_loss, ['amount']);
    const plType = pickString(rec.trading_profit_loss, ['type'], '').toLowerCase();
    derivedEquity += plType === 'loss' ? -plAmt : plType === 'profit' ? plAmt : 0;
  }

  const capitalEquity = pickNumber(
    rec,
    ['capital_equity', 'capitalEquity', 'netWorth', 'net_worth', 'equity'],
    derivedEquity
  );

  return { totalAssets, totalLiabilities, capitalEquity, assets, liabilities };
}

export function normalizeTrialBalance(raw: unknown): TrialBalanceData {
  const rec = asRecord(raw);
  const rowsRaw = extractArray(raw, ['trial_balance', 'accounts', 'entries', 'trialBalance', 'rows']);
  const rows: TrialBalanceRow[] = rowsRaw.map((row, idx) => ({
    id: pickString(row, ['id', 'account_id', 'accountId', 'ledger_id', 'ledgerId'], `tb-${idx}`),
    accountName: pickString(
      row,
      ['account_name', 'accountName', 'ledger_name', 'ledgerName', 'name', 'particulars'],
      'Account'
    ),
    groupName: pickString(row, ['group_name', 'groupName', 'parentGroup', 'category'], '') || undefined,
    debit: pickNumber(row, ['debit', 'debit_amount', 'total_debit', 'debitAmount', 'dr', 'closing_debit']),
    credit: pickNumber(row, ['credit', 'credit_amount', 'total_credit', 'creditAmount', 'cr', 'closing_credit']),
  }));

  const totalsRec = isRecord(rec.totals) ? rec.totals : rec;
  const sumDr = rows.reduce((s, r) => s + r.debit, 0);
  const sumCr = rows.reduce((s, r) => s + r.credit, 0);
  const totalDebit = pickNumber(totalsRec, ['total_debit', 'totalDebit', 'debitTotal'], sumDr);
  const totalCredit = pickNumber(totalsRec, ['total_credit', 'totalCredit', 'creditTotal'], sumCr);

  return { rows, totalDebit, totalCredit, isBalanced: Math.abs(totalDebit - totalCredit) < 0.5 };
}

export function normalizeCashBankFlow(raw: unknown): CashBankFlowData {
  const rec = asRecord(raw);
  const seriesRaw = Array.isArray(rec.series ?? rec.chart ?? rec.daily)
    ? ((rec.series ?? rec.chart ?? rec.daily) as UnknownRecord[]).filter(isRecord)
    : [];
  const txRaw = extractArray(raw, ['transactions', 'postings', 'entries', 'movements']);

  const transactions: FlowTransaction[] = txRaw.map((row, idx) => {
    const debit = pickNumber(row, ['debit', 'in_amount', 'inflow', 'receipt']);
    const credit = pickNumber(row, ['credit', 'out_amount', 'outflow', 'payment']);
    const rawType = pickString(row, ['type', 'direction', 'flowType'], '').toLowerCase();
    const isOut = rawType.includes('out') || rawType.includes('pay') || rawType === 'cr' || credit > debit;
    const amount = pickNumber(row, ['amount', 'value'], isOut ? credit : debit);
    const oppLedger = isRecord(row.opposite_ledger) ? row.opposite_ledger : null;
    const vType = isRecord(row.voucher_type) ? row.voucher_type : null;
    return {
      id: pickString(row, ['id', 'posting_id', 'postingId', 'voucher_id'], `flow-${idx}`),
      date: pickString(row, ['date', 'posting_date', 'postingDate', 'voucher_date'], ''),
      particulars: pickString(
        row,
        ['particulars', 'narration', 'ledger_name', 'ledgerName', 'description', 'party_name'],
        oppLedger ? pickString(oppLedger, ['name'], 'Ledger Entry') : 'Ledger Entry'
      ),
      voucherNo:
        pickString(row, ['voucher_no', 'voucherNo', 'voucher_number', 'reference_no'], '') ||
        (vType ? pickString(vType, ['name'], '') : '') ||
        undefined,
      type: isOut ? 'outflow' : 'inflow',
      amount,
      balance: pickOptionalNumber(row, ['balance', 'running_balance', 'runningBalance']),
    };
  });

  const calcInflow = transactions.filter((t) => t.type === 'inflow').reduce((s, t) => s + t.amount, 0);
  const calcOutflow = transactions.filter((t) => t.type === 'outflow').reduce((s, t) => s + t.amount, 0);

  const openingBalance = pickNumber(rec, ['opening_balance', 'openingBalance', 'opening']);
  const totalInflow = pickNumber(rec, ['total_inflow', 'totalInflow', 'inflow', 'total_receipts', 'receipts'], calcInflow);
  const totalOutflow = pickNumber(rec, ['total_outflow', 'totalOutflow', 'outflow', 'total_payments', 'payments'], calcOutflow);
  const closingBalance = pickNumber(
    rec,
    ['closing_balance', 'closingBalance', 'closing'],
    openingBalance + totalInflow - totalOutflow
  );

  const series: FlowPoint[] = seriesRaw.map((p, idx) => ({
    label: pickString(p, ['label', 'date', 'period'], `D${idx + 1}`),
    inflow: pickNumber(p, ['inflow', 'receipts', 'debit', 'in']),
    outflow: pickNumber(p, ['outflow', 'payments', 'credit', 'out']),
  }));

  return { openingBalance, totalInflow, totalOutflow, closingBalance, series, transactions };
}

export function normalizeSundryDebtors(raw: unknown): SundryDebtorsData {
  const rec = asRecord(raw);
  const rows = extractArray(raw, ['debtors', 'customers', 'receivables']);
  const debtors: SundryDebtor[] = rows
    .map((row, idx) => ({
      customerId: pickNumber(row, ['customer_id', 'id', 'ledger_id'], idx + 1),
      customerName: pickString(row, ['customer_name', 'name', 'ledger_name', 'party_name'], 'Customer'),
      phone: pickString(row, ['phone', 'mobile', 'contact_no'], '') || undefined,
      outstandingBalance: pickNumber(row, [
        'outstanding_balance',
        'amount_due',
        'amountDue',
        'balance',
        'closing_balance',
        'amount',
      ]),
      creditLimit: pickOptionalNumber(row, ['credit_limit', 'creditLimit']),
      overdueDays: pickOptionalNumber(row, ['overdue_days', 'overdueDays', 'days_overdue']),
      agingBucket: pickString(row, ['aging_bucket', 'agingBucket', 'aging'], '') || undefined,
      lastPaymentDate: pickString(row, ['last_payment_date', 'lastPaymentDate'], '') || undefined,
    }))
    .sort((a, b) => b.outstandingBalance - a.outstandingBalance);

  const calcTotal = debtors.reduce((s, d) => s + d.outstandingBalance, 0);
  const totalReceivable = pickNumber(rec, ['total_receivable', 'totalReceivable', 'totalDue'], calcTotal);
  return { totalReceivable, debtors };
}

export function normalizeLedgerPostings(raw: unknown): LedgerPosting[] {
  const rows = extractArray(raw, ['postings', 'entries', 'transactions', 'ledgerPostings']);
  return rows.map((row, idx) => {
    const vType = isRecord(row.voucher_type) ? row.voucher_type : null;
    const accLedger = isRecord(row.account_ledger) ? row.account_ledger : null;
    return {
      id: pickString(row, ['id', 'posting_id', 'postingId', 'voucher_id'], `led-${idx}`),
      date: pickString(row, ['date', 'posting_date', 'postingDate', 'voucher_date', 'entry_date'], ''),
      voucherNo: pickString(row, ['voucher_no', 'voucherNo', 'voucher_number', 'reference_no'], `VCH-${idx + 1}`),
      voucherType: vType
        ? pickString(vType, ['name'], 'Journal')
        : pickString(row, ['voucher_type', 'voucherType', 'type'], 'Journal'),
      ledgerName: accLedger
        ? pickString(accLedger, ['name'], 'Ledger')
        : pickString(row, ['ledger_name', 'ledgerName', 'account_name', 'accountName'], 'Ledger'),
      particulars: pickString(row, ['particulars', 'narration', 'description', 'remarks'], '—'),
      debit: pickNumber(row, ['debit', 'debit_amount', 'debitAmount', 'dr']),
      credit: pickNumber(row, ['credit', 'credit_amount', 'creditAmount', 'cr']),
    };
  });
}
