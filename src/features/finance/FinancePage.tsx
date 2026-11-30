import { useQueryClient } from '@tanstack/react-query';
import { AlertCircle, CheckCircle2, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BalanceSheetGroup, PnLLineItem } from '@/api/adapters/financials';
import {
  useBalanceSheet,
  useBankFlow,
  useCashFlow,
  useLedgerPostings,
  useSundryDebtors,
  useTradingPnL,
  useTrialBalance,
} from '@/api/hooks/useFinancials';
import { useCustomerSalesHistory } from '@/api/hooks/useSales';
import { queryKeys } from '@/api/queryKeys';
import {
  AmountText,
  Badge,
  BottomSheet,
  Card,
  EmptyState,
  ErrorState,
  KpiCard,
  KpiGridSkeleton,
  ListRow,
  ListSkeleton,
  PullToRefresh,
  SearchInput,
  SectionHeader,
  SegmentedControl,
} from '@/components/ui';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { formatShortDate } from '@/lib/dates';
import { formatINR } from '@/lib/format';

type FinanceTab = 'pnl' | 'balance' | 'trial' | 'flow' | 'debtors' | 'ledger';

const FINANCE_TABS: ReadonlyArray<{ id: FinanceTab; label: string }> = [
  { id: 'pnl', label: 'Profit & Loss' },
  { id: 'balance', label: 'Balance Sheet' },
  { id: 'trial', label: 'Trial Balance' },
  { id: 'flow', label: 'Cash/Bank Flow' },
  { id: 'debtors', label: 'Receivables' },
  { id: 'ledger', label: 'Ledger' },
];

function ExpandablePnLGroup({ item }: { item: PnLLineItem }) {
  const [open, setOpen] = useState(true);
  const hasChildren = Boolean(item.children?.length);

  return (
    <div className="border-b border-slate-100 last:border-b-0 dark:border-slate-800">
      <button
        type="button"
        onClick={() => hasChildren && setOpen((v) => !v)}
        className="flex min-h-[48px] w-full items-center justify-between gap-2 px-4 py-3 text-left"
      >
        <div className="flex min-w-0 items-center gap-2">
          {hasChildren &&
            (open ? (
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
            ))}
          <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {item.name}
          </span>
        </div>
        <AmountText value={item.amount} className="shrink-0 text-sm font-bold" />
      </button>

      {hasChildren && open && (
        <div className="space-y-1 bg-slate-50/80 px-4 pb-3 pt-1 dark:bg-slate-800/40">
          {item.children!.map((child) => (
            <div key={child.id} className="flex items-center justify-between gap-2 py-1 text-xs">
              <span className="truncate pl-5 text-slate-600 dark:text-slate-300">{child.name}</span>
              <AmountText
                value={child.amount}
                className="shrink-0 font-medium text-slate-800 dark:text-slate-200"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CollapsibleBSGroup({ group }: { group: BalanceSheetGroup }) {
  const [open, setOpen] = useState(true);
  return (
    <Card padded={false} className="overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-[48px] w-full items-center justify-between gap-2 bg-slate-50/70 px-4 py-3 text-left dark:bg-slate-800/50"
      >
        <div className="flex min-w-0 items-center gap-2">
          {open ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
          )}
          <span className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
            {group.name}
          </span>
        </div>
        <AmountText value={group.total} className="shrink-0 text-sm font-bold" />
      </button>

      {open && (
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {group.items.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-2 px-4 py-2.5 text-xs">
              <span className="truncate text-slate-600 dark:text-slate-300">{item.name}</span>
              <AmountText value={item.amount} className="shrink-0 font-semibold" />
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export function FinancePage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<FinanceTab>('pnl');
  const [flowMode, setFlowMode] = useState<'cash' | 'bank'>('cash');
  const [debtorSearch, setDebtorSearch] = useState('');
  const [ledgerSearch, setLedgerSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<number | null>(null);

  const debouncedDebtorSearch = useDebouncedValue(debtorSearch, 300);
  const debouncedLedgerSearch = useDebouncedValue(ledgerSearch, 300);

  const pnlQ = useTradingPnL(tab === 'pnl');
  const bsQ = useBalanceSheet(tab === 'balance');
  const tbQ = useTrialBalance(tab === 'trial');
  const cashFlowQ = useCashFlow(tab === 'flow' && flowMode === 'cash');
  const bankFlowQ = useBankFlow(tab === 'flow' && flowMode === 'bank');
  const debtorsQ = useSundryDebtors(tab === 'debtors');
  const ledgerQ = useLedgerPostings(tab === 'ledger');
  const customerHistoryQ = useCustomerSalesHistory(selectedCustomerId);

  const handleRefresh = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.financials.all });

  const activeFlowQ = flowMode === 'cash' ? cashFlowQ : bankFlowQ;

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="space-y-4">
        <SegmentedControl options={FINANCE_TABS} value={tab} onChange={setTab} scrollable />

        {/* Profit & Loss */}
        {tab === 'pnl' && (
          <div className="space-y-4">
            {pnlQ.isLoading ? (
              <KpiGridSkeleton count={3} />
            ) : pnlQ.isError ? (
              <ErrorState error={pnlQ.error} onRetry={() => void pnlQ.refetch()} />
            ) : (
              <>
                <Card
                  className={
                    (pnlQ.data?.netProfit ?? 0) >= 0
                      ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-950/30'
                      : 'border-red-200 bg-red-50/70 dark:border-red-900/50 dark:bg-red-950/30'
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      Net {(pnlQ.data?.netProfit ?? 0) >= 0 ? 'Profit' : 'Loss'}
                    </p>
                    <Badge variant={(pnlQ.data?.netProfit ?? 0) >= 0 ? 'emerald' : 'red'}>
                      Gross: <AmountText value={pnlQ.data?.grossProfit ?? 0} compact />
                    </Badge>
                  </div>
                  <div className="mt-1.5 text-3xl font-bold">
                    <AmountText value={pnlQ.data?.netProfit ?? 0} colorBySign />
                  </div>
                </Card>

                <div className="grid grid-cols-2 gap-3">
                  <KpiCard label="Total Income" value={pnlQ.data?.totalIncome ?? 0} />
                  <KpiCard label="Total Expenses" value={pnlQ.data?.totalExpense ?? 0} />
                </div>

                {Boolean(pnlQ.data?.incomeGroups.length) && (
                  <section className="space-y-2">
                    <SectionHeader title="Income Breakdown" />
                    <Card padded={false}>
                      {pnlQ.data!.incomeGroups.map((g) => (
                        <ExpandablePnLGroup key={g.id} item={g} />
                      ))}
                    </Card>
                  </section>
                )}

                {Boolean(pnlQ.data?.expenseGroups.length) && (
                  <section className="space-y-2">
                    <SectionHeader title="Expense Breakdown" />
                    <Card padded={false}>
                      {pnlQ.data!.expenseGroups.map((g) => (
                        <ExpandablePnLGroup key={g.id} item={g} />
                      ))}
                    </Card>
                  </section>
                )}
              </>
            )}
          </div>
        )}

        {/* Balance Sheet */}
        {tab === 'balance' && (
          <div className="space-y-4">
            {bsQ.isLoading ? (
              <KpiGridSkeleton count={3} />
            ) : bsQ.isError ? (
              <ErrorState error={bsQ.error} onRetry={() => void bsQ.refetch()} />
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <KpiCard label="Total Assets" value={bsQ.data?.totalAssets ?? 0} />
                  <KpiCard label="Total Liabilities" value={bsQ.data?.totalLiabilities ?? 0} />
                  <KpiCard
                    label="Capital & Equity"
                    value={bsQ.data?.capitalEquity ?? 0}
                    highlight
                    className="col-span-2"
                  />
                </div>

                {Boolean(bsQ.data?.assets.length) && (
                  <section className="space-y-2.5">
                    <SectionHeader title="Assets" />
                    {bsQ.data!.assets.map((g) => (
                      <CollapsibleBSGroup key={g.id} group={g} />
                    ))}
                  </section>
                )}

                {Boolean(bsQ.data?.liabilities.length) && (
                  <section className="space-y-2.5">
                    <SectionHeader title="Liabilities & Equity" />
                    {bsQ.data!.liabilities.map((g) => (
                      <CollapsibleBSGroup key={g.id} group={g} />
                    ))}
                  </section>
                )}
              </>
            )}
          </div>
        )}

        {/* Trial Balance */}
        {tab === 'trial' && (
          <div className="space-y-3">
            {tbQ.isLoading ? (
              <ListSkeleton rows={6} />
            ) : tbQ.isError ? (
              <ErrorState error={tbQ.error} onRetry={() => void tbQ.refetch()} />
            ) : !tbQ.data?.rows.length ? (
              <EmptyState title="No trial balance entries" />
            ) : (
              <>
                <Card className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Reconciliation Check
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">
                      {tbQ.data.isBalanced ? 'Debit & Credit Match' : 'Totals Do Not Match'}
                    </p>
                  </div>
                  {tbQ.data.isBalanced ? (
                    <Badge variant="emerald">
                      <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                      Balanced
                    </Badge>
                  ) : (
                    <Badge variant="red">
                      <AlertCircle className="mr-1 h-3.5 w-3.5" />
                      Diff: <AmountText value={tbQ.data.totalDebit - tbQ.data.totalCredit} />
                    </Badge>
                  )}
                </Card>

                <Card padded={false} className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[420px] border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 bg-slate-50 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-400">
                          <th className="sticky left-0 z-10 bg-slate-50 px-3.5 py-3 dark:bg-slate-800">
                            Account
                          </th>
                          <th className="px-3 py-3 text-right">Debit (₹)</th>
                          <th className="px-3.5 py-3 text-right">Credit (₹)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {tbQ.data.rows.map((row) => (
                          <tr key={row.id} className="bg-white dark:bg-slate-900">
                            <td className="sticky left-0 z-10 max-w-[180px] bg-white px-3.5 py-2.5 dark:bg-slate-900">
                              <p className="truncate font-semibold text-slate-900 dark:text-slate-100">
                                {row.accountName}
                              </p>
                              {row.groupName && (
                                <p className="truncate text-[10px] text-slate-500">
                                  {row.groupName}
                                </p>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-right font-medium">
                              {row.debit > 0 ? <AmountText value={row.debit} /> : '—'}
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-medium">
                              {row.credit > 0 ? <AmountText value={row.credit} /> : '—'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t-2 border-slate-300 bg-olive-50/70 font-bold dark:border-slate-700 dark:bg-olive-950/40">
                          <td className="sticky left-0 z-10 bg-olive-50 px-3.5 py-3 dark:bg-olive-950">
                            Total
                          </td>
                          <td className="px-3 py-3 text-right">
                            <AmountText value={tbQ.data.totalDebit} />
                          </td>
                          <td className="px-3.5 py-3 text-right">
                            <AmountText value={tbQ.data.totalCredit} />
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </Card>
              </>
            )}
          </div>
        )}

        {/* Cash / Bank Flow */}
        {tab === 'flow' && (
          <div className="space-y-4">
            <SegmentedControl
              options={[
                { id: 'cash', label: 'Cash Flow' },
                { id: 'bank', label: 'Bank Flow' },
              ]}
              value={flowMode}
              onChange={setFlowMode}
            />

            {activeFlowQ.isLoading ? (
              <KpiGridSkeleton count={4} />
            ) : activeFlowQ.isError ? (
              <ErrorState error={activeFlowQ.error} onRetry={() => void activeFlowQ.refetch()} />
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <KpiCard label="Opening Balance" value={activeFlowQ.data?.openingBalance ?? 0} />
                  <KpiCard
                    label="Closing Balance"
                    value={activeFlowQ.data?.closingBalance ?? 0}
                    highlight
                  />
                  <KpiCard label="Total Inflow" value={activeFlowQ.data?.totalInflow ?? 0} />
                  <KpiCard label="Total Outflow" value={activeFlowQ.data?.totalOutflow ?? 0} />
                </div>

                {Boolean(activeFlowQ.data?.series.length) && (
                  <Card>
                    <SectionHeader title="Inflow vs Outflow" />
                    <div className="mt-3 h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={activeFlowQ.data!.series}
                          margin={{ top: 4, right: 4, left: -16, bottom: 0 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                          <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                          <YAxis
                            tick={{ fontSize: 10, fill: '#64748b' }}
                            tickFormatter={(v: number) => formatINR(v, { compact: true })}
                          />
                          <Tooltip
                            contentStyle={{
                              borderRadius: 12,
                              border: 'none',
                              backgroundColor: 'rgba(15, 23, 42, 0.94)',
                              color: '#fff',
                              fontSize: 12,
                            }}
                            formatter={(v: number) => formatINR(v)}
                          />
                          <Bar dataKey="inflow" name="Inflow" fill="#3D632C" radius={[4, 4, 0, 0]} />
                          <Bar dataKey="outflow" name="Outflow" fill="#F59E0B" radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>
                )}

                <section className="space-y-2">
                  <SectionHeader title="Transactions" />
                  {!activeFlowQ.data?.transactions.length ? (
                    <EmptyState title="No movements recorded" />
                  ) : (
                    <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
                      {activeFlowQ.data.transactions.map((tx) => (
                        <ListRow
                          key={tx.id}
                          title={tx.particulars}
                          subtitle={`${formatShortDate(tx.date)}${
                            tx.voucherNo ? ` · ${tx.voucherNo}` : ''
                          }`}
                          badge={
                            <Badge variant={tx.type === 'inflow' ? 'emerald' : 'amber'}>
                              {tx.type === 'inflow' ? 'In' : 'Out'}
                            </Badge>
                          }
                          rightTop={
                            <AmountText
                              value={tx.type === 'inflow' ? tx.amount : -tx.amount}
                              colorBySign
                              showSign
                            />
                          }
                        />
                      ))}
                    </Card>
                  )}
                </section>
              </>
            )}
          </div>
        )}

        {/* Sundry Debtors */}
        {tab === 'debtors' && (
          <div className="space-y-4">
            <SearchInput
              value={debtorSearch}
              onChange={setDebtorSearch}
              placeholder="Search customer…"
              ariaLabel="Search sundry debtors"
            />
            {debtorsQ.isLoading ? (
              <ListSkeleton rows={5} />
            ) : debtorsQ.isError ? (
              <ErrorState error={debtorsQ.error} onRetry={() => void debtorsQ.refetch()} />
            ) : (
              <>
                <KpiCard
                  label="Total Receivable"
                  value={debtorsQ.data?.totalReceivable ?? 0}
                  subtitle={`${debtorsQ.data?.debtors.length ?? 0} accounts`}
                  highlight
                />
                {!debtorsQ.data?.debtors.length ? (
                  <EmptyState title="No receivables" />
                ) : (
                  <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
                    {debtorsQ.data.debtors
                      .filter((d) =>
                        debouncedDebtorSearch
                          ? d.customerName
                              .toLowerCase()
                              .includes(debouncedDebtorSearch.toLowerCase())
                          : true
                      )
                      .map((d) => (
                        <ListRow
                          key={d.customerId}
                          onClick={() => setSelectedCustomerId(d.customerId)}
                          title={d.customerName}
                          subtitle={
                            [
                              d.phone,
                              d.creditLimit !== undefined
                                ? `Limit ${formatINR(d.creditLimit)}`
                                : null,
                            ]
                              .filter(Boolean)
                              .join(' · ') || 'Credit customer'
                          }
                          badge={
                            d.overdueDays !== undefined ? (
                              <Badge
                                variant={
                                  d.overdueDays >= 60
                                    ? 'red'
                                    : d.overdueDays >= 30
                                      ? 'amber'
                                      : 'slate'
                                }
                              >
                                {d.overdueDays}d overdue
                              </Badge>
                            ) : undefined
                          }
                          rightTop={<AmountText value={d.outstandingBalance} />}
                        />
                      ))}
                  </Card>
                )}
              </>
            )}
          </div>
        )}

        {/* Ledger Postings */}
        {tab === 'ledger' && (
          <div className="space-y-4">
            <SearchInput
              value={ledgerSearch}
              onChange={setLedgerSearch}
              placeholder="Search ledger, voucher or narration…"
              ariaLabel="Search ledger postings"
            />
            {ledgerQ.isLoading ? (
              <ListSkeleton rows={5} />
            ) : ledgerQ.isError ? (
              <ErrorState error={ledgerQ.error} onRetry={() => void ledgerQ.refetch()} />
            ) : !ledgerQ.data?.length ? (
              <EmptyState title="No ledger postings found" />
            ) : (
              <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
                {ledgerQ.data
                  .filter((p) => {
                    if (!debouncedLedgerSearch) return true;
                    const q = debouncedLedgerSearch.toLowerCase();
                    return (
                      p.ledgerName.toLowerCase().includes(q) ||
                      p.voucherNo.toLowerCase().includes(q) ||
                      p.particulars.toLowerCase().includes(q)
                    );
                  })
                  .map((p) => (
                    <ListRow
                      key={p.id}
                      title={p.ledgerName}
                      subtitle={`${p.voucherNo} · ${formatShortDate(p.date)} · ${p.particulars}`}
                      badge={<Badge variant="slate">{p.voucherType}</Badge>}
                      rightTop={
                        p.debit > 0 ? (
                          <span className="text-emerald-700 dark:text-emerald-400">
                            Dr <AmountText value={p.debit} />
                          </span>
                        ) : (
                          <span className="text-amber-700 dark:text-amber-400">
                            Cr <AmountText value={p.credit} />
                          </span>
                        )
                      }
                    />
                  ))}
              </Card>
            )}
          </div>
        )}
      </div>

      <BottomSheet
        open={selectedCustomerId !== null}
        onClose={() => setSelectedCustomerId(null)}
        title={customerHistoryQ.data?.customerName ?? 'Customer Sales History'}
      >
        {customerHistoryQ.isLoading ? (
          <ListSkeleton rows={3} />
        ) : customerHistoryQ.isError ? (
          <ErrorState
            error={customerHistoryQ.error}
            onRetry={() => void customerHistoryQ.refetch()}
          />
        ) : !customerHistoryQ.data?.invoices.length ? (
          <EmptyState title="No invoices found" />
        ) : (
          <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
            {customerHistoryQ.data.invoices.map((inv, idx) => (
              <ListRow
                key={`${inv.invoice}-${idx}`}
                title={`Invoice #${inv.invoice}`}
                subtitle={formatShortDate(inv.date)}
                rightTop={<AmountText value={inv.amount} />}
              />
            ))}
          </Card>
        )}
      </BottomSheet>
    </PullToRefresh>
  );
}
