import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/api/queryKeys';
import { useGlobalDateRange } from '@/hooks/useGlobalDateRange';
import {
  fetchBalanceSheet,
  fetchBankFlow,
  fetchCashFlow,
  fetchLedgerPostings,
  fetchSundryDebtors,
  fetchTradingPnL,
  fetchTrialBalance,
} from '@/api/modules/financials';

const REPORT_STALE_MS = 5 * 60 * 1000;

export function useTradingPnL(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.financials.tradingPnL(range),
    queryFn: () => fetchTradingPnL(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useBalanceSheet(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.financials.balanceSheet(range),
    queryFn: () => fetchBalanceSheet(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useTrialBalance(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.financials.trialBalance(range),
    queryFn: () => fetchTrialBalance(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useCashFlow(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.financials.cashFlow(range),
    queryFn: () => fetchCashFlow(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useBankFlow(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.financials.bankFlow(range),
    queryFn: () => fetchBankFlow(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useSundryDebtors(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.financials.sundryDebtors(range),
    queryFn: () => fetchSundryDebtors(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}

export function useLedgerPostings(enabled = true) {
  const range = useGlobalDateRange();
  return useQuery({
    queryKey: queryKeys.financials.ledgerPostings(range),
    queryFn: () => fetchLedgerPostings(range),
    staleTime: REPORT_STALE_MS,
    refetchOnWindowFocus: true,
    enabled,
  });
}
