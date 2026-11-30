import { apiGet } from '@/api/client';
import { API_ENDPOINTS } from '@/api/endpoints';
import { buildDateQueryParams, buildQueryParams, DateRangeParams } from '@/api/params';
import {
  BalanceSheetData,
  CashBankFlowData,
  LedgerPosting,
  normalizeBalanceSheet,
  normalizeCashBankFlow,
  normalizeLedgerPostings,
  normalizeSundryDebtors,
  normalizeTradingPnL,
  normalizeTrialBalance,
  SundryDebtorsData,
  TradingPnLData,
  TrialBalanceData,
} from '@/api/adapters/financials';

export async function fetchTradingPnL(range: DateRangeParams): Promise<TradingPnLData> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_TRADING_PNL, buildDateQueryParams(range));
  return normalizeTradingPnL(raw);
}

export async function fetchBalanceSheet(range: DateRangeParams): Promise<BalanceSheetData> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_BALANCE_SHEET, buildDateQueryParams(range));
  return normalizeBalanceSheet(raw);
}

export async function fetchTrialBalance(range: DateRangeParams): Promise<TrialBalanceData> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_TRIAL_BALANCE, buildDateQueryParams(range));
  return normalizeTrialBalance(raw);
}

export async function fetchCashFlow(range: DateRangeParams): Promise<CashBankFlowData> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_CASH_FLOW, buildDateQueryParams(range));
  return normalizeCashBankFlow(raw);
}

export async function fetchBankFlow(range: DateRangeParams): Promise<CashBankFlowData> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_BANK_FLOW, buildDateQueryParams(range));
  return normalizeCashBankFlow(raw);
}

export async function fetchSundryDebtors(range: DateRangeParams): Promise<SundryDebtorsData> {
  const raw = await apiGet(API_ENDPOINTS.REPORT_SUNDRY_DEBTORS, buildDateQueryParams(range));
  return normalizeSundryDebtors(raw);
}

export async function fetchLedgerPostings(
  range: DateRangeParams,
  search?: string
): Promise<LedgerPosting[]> {
  const raw = await apiGet(
    API_ENDPOINTS.REPORT_LEDGER_POSTINGS,
    buildQueryParams({ ...buildDateQueryParams(range), search })
  );
  return normalizeLedgerPostings(raw);
}
