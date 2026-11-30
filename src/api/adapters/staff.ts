import { env } from '@/lib/env';
import {
  asRecord,
  extractArray,
  isRecord,
  pickBoolean,
  pickNumber,
  pickOptionalNumber,
  pickString,
} from './common';

export interface AuthorRoyaltyProduct {
  productId: string;
  productName: string;
  productAlias?: string;
  royaltyRate: number;
  unitsSold: number;
  productRoyaltyAmount: number;
  agreementDate?: string;
  expiryDate?: string;
}

export interface AuthorRoyaltyItem {
  authorId: string;
  authorName: string;
  bio?: string;
  photoUrl?: string;
  totalRoyaltyAmount: number;
  payableBalance: number;
  totalUnitsSold: number;
  totalProducts: number;
  products: AuthorRoyaltyProduct[];
}

export interface AuthorRoyaltySummary {
  totalAuthors: number;
  totalRoyaltyAmount: number;
  totalPayableBalance: number;
  totalUnitsSold: number;
  authors: AuthorRoyaltyItem[];
}

export interface ActiveCashier {
  id: string;
  name: string;
  counterName?: string;
  shiftStart: string;
  isOnline: boolean;
  currentDrawerAmount?: number;
  billsCount?: number;
}

export interface CashierReportItem {
  id: string;
  cashierName: string;
  date: string;
  billsCount: number;
  cashAmount: number;
  upiAndCardAmount: number;
  totalCollection: number;
  variance?: number;
}

export interface SalaryItem {
  id: string;
  employeeName: string;
  designation?: string;
  monthLabel?: string;
  amount: number;
  paidDate?: string;
  paymentMode?: string;
  status: 'pending' | 'paid';
}

export interface SalarySummary {
  totalAmount: number;
  items: SalaryItem[];
}

function resolveMediaUrl(path: string): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  if (path.startsWith('/') && env.rawApiBaseUrl) {
    return `${env.rawApiBaseUrl}${path}`;
  }
  return path;
}

/**
 * Normalizes GET /Product/author-royalty-summary matching exact response:
 * {
 *   "summary": { "total_authors": 2, "total_royalty_amount": 820.0, "total_units_sold": 36 },
 *   "data": [ { author_id, author_name, bio, photo, total_royalty_amount, payable_balance, total_units_sold, total_products, products: [...] } ]
 * }
 */
export function normalizeAuthorRoyaltySummary(raw: unknown): AuthorRoyaltySummary {
  const root = isRecord(raw) ? raw : {};
  const summaryRec = isRecord(root.summary) ? root.summary : asRecord(raw);
  const rowsRaw = Array.isArray(root.data)
    ? root.data.filter(isRecord)
    : extractArray(raw, ['authors', 'royalties', 'items']);

  const authors: AuthorRoyaltyItem[] = rowsRaw
    .map((row, idx) => {
      const productsRaw = Array.isArray(row.products) ? row.products.filter(isRecord) : [];
      const products: AuthorRoyaltyProduct[] = productsRaw.map((p, j) => ({
        productId: pickString(p, ['product_id', 'id'], `prod-${idx}-${j}`),
        productName: pickString(p, ['product_name', 'name', 'title'], 'Untitled Book'),
        productAlias: pickString(p, ['product_alias', 'alias'], '') || undefined,
        royaltyRate: pickNumber(p, ['royalty_rate', 'rate']),
        unitsSold: pickNumber(p, ['units_sold', 'quantity']),
        productRoyaltyAmount: pickNumber(p, ['product_royalty_amount', 'royalty_amount', 'amount']),
        agreementDate: pickString(p, ['agreement_date'], '') || undefined,
        expiryDate: pickString(p, ['expiry_date'], '') || undefined,
      }));

      const totalRoyaltyAmount = pickNumber(row, [
        'total_royalty_amount',
        'royalty_earned',
        'royaltyEarned',
        'totalRoyalty',
      ]);
      const payableBalance = pickNumber(row, [
        'payable_balance',
        'payableBalance',
        'payable_amount',
        'pending_royalty',
      ]);
      const photoRaw = pickString(row, ['photo', 'avatar', 'image'], '');

      return {
        authorId: pickString(row, ['author_id', 'id', 'authorId'], `auth-${idx}`),
        authorName: pickString(row, ['author_name', 'name', 'author'], 'Author'),
        bio: pickString(row, ['bio', 'description'], '') || undefined,
        photoUrl: resolveMediaUrl(photoRaw),
        totalRoyaltyAmount,
        payableBalance,
        totalUnitsSold: pickNumber(row, ['total_units_sold', 'units_sold']),
        totalProducts: pickNumber(row, ['total_products', 'books_count'], products.length),
        products,
      };
    })
    .sort((a, b) => b.payableBalance - a.payableBalance);

  const calcPayable = authors.reduce((s, a) => s + a.payableBalance, 0);
  const calcRoyalty = authors.reduce((s, a) => s + a.totalRoyaltyAmount, 0);
  const calcUnits = authors.reduce((s, a) => s + a.totalUnitsSold, 0);

  return {
    totalAuthors: pickNumber(summaryRec, ['total_authors', 'totalAuthors'], authors.length),
    totalRoyaltyAmount: pickNumber(
      summaryRec,
      ['total_royalty_amount', 'totalRoyaltyAmount', 'total_earned'],
      calcRoyalty
    ),
    totalPayableBalance: pickNumber(
      summaryRec,
      ['total_payable_balance', 'total_payable', 'totalPayable'],
      calcPayable
    ),
    totalUnitsSold: pickNumber(summaryRec, ['total_units_sold', 'totalUnitsSold'], calcUnits),
    authors,
  };
}

export function normalizeActiveCashiers(raw: unknown): ActiveCashier[] {
  const rows = extractArray(raw, ['cashiers', 'activeCashiers', 'logs']);
  return rows.map((row, idx) => {
    const nestedCashier = isRecord(row.cashier) ? row.cashier : null;
    const nestedCounter = isRecord(row.counter) ? row.counter : null;
    return {
      id: pickString(row, ['id', 'cashier_id', 'cashierId', 'user_id'], `cash-${idx}`),
      name: nestedCashier
        ? pickString(nestedCashier, ['name'], 'Cashier')
        : pickString(row, ['cashier_name', 'cashierName', 'name', 'user_name', 'employee_name'], 'Cashier'),
      counterName: nestedCounter
        ? pickString(nestedCounter, ['name'], '') || undefined
        : pickString(row, ['counter_name', 'counterName', 'terminal', 'branch', 'counter'], '') || undefined,
      shiftStart: pickString(row, ['in_time', 'shift_start', 'shiftStart', 'login_time', 'loginTime', 'started_at'], ''),
      isOnline: pickBoolean(row, ['is_active', 'isActive', 'is_online', 'active'], true),
      currentDrawerAmount: pickOptionalNumber(row, ['drawer_amount', 'drawerAmount', 'cash_in_hand', 'collection']),
      billsCount: pickOptionalNumber(row, ['bills_count', 'billsCount', 'invoice_count', 'transactions']),
    };
  });
}

export function normalizeCashierReport(raw: unknown): CashierReportItem[] {
  const rows = extractArray(raw, ['cashier_reports', 'reports', 'cashiers', 'items']);
  return rows.map((row, idx) => {
    const cashAmount = pickNumber(row, ['cash_in', 'cash_amount', 'cashAmount', 'cash_collection', 'cash']);
    const digital = pickNumber(row, ['bank_in', 'upi_and_card_amount', 'upiAndCardAmount', 'digital_amount', 'bank_amount']);
    return {
      id: pickString(row, ['id', 'cashier_id', 'cashierId'], `crep-${idx}`),
      cashierName: pickString(row, ['cashier_name', 'cashierName', 'name', 'user_name'], 'Cashier'),
      date: pickString(row, ['date', 'in_time', 'shift_date', 'report_date'], ''),
      billsCount: pickNumber(row, ['bills_count', 'billsCount', 'invoice_count', 'total_bills', 'count']),
      cashAmount,
      upiAndCardAmount: digital,
      totalCollection: pickNumber(
        row,
        ['total_sale', 'total_collection', 'totalCollection', 'total_amount', 'total_sales'],
        cashAmount + digital
      ),
      variance: pickOptionalNumber(row, ['variance', 'cash_difference', 'discrepancy']),
    };
  });
}

export function normalizeSalarySummary(raw: unknown, status: 'pending' | 'paid'): SalarySummary {
  const rec = asRecord(raw);
  const rows = extractArray(raw, ['employees', 'salaries', 'items']);
  const items: SalaryItem[] = rows.map((row, idx) => ({
    id: pickString(row, ['id', 'employee', 'employee_id', 'employeeId', 'salary_id'], `sal-${status}-${idx}`),
    employeeName: pickString(row, ['employee_name', 'employeeName', 'name', 'staff_name'], 'Staff Member'),
    designation: pickString(row, ['designation', 'role', 'department'], '') || undefined,
    monthLabel: pickString(row, ['month', 'salary_month', 'period'], '') || undefined,
    amount: pickNumber(
      row,
      status === 'pending'
        ? ['balance', 'pending_amount', 'total_payable', 'amount', 'net_salary', 'salary']
        : ['amount', 'total_paid', 'paid_amount', 'net_salary', 'salary']
    ),
    paidDate: pickString(row, ['paid_date', 'paidDate', 'payment_date', 'date'], '') || undefined,
    paymentMode: pickString(row, ['payment_mode', 'paymentMode', 'mode'], '') || undefined,
    status,
  }));

  const calcTotal = items.reduce((s, it) => s + it.amount, 0);
  return {
    totalAmount: pickNumber(rec, ['total_amount', 'totalAmount', 'total_salary', 'total_pending', 'total_paid'], calcTotal),
    items,
  };
}
