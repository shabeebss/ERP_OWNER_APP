import { useQueryClient } from '@tanstack/react-query';
import { Check, Truck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { SettlementSlice } from '@/api/adapters/sales';
import {
  useApproveSaleReturn,
  useDiscountsReport,
  useGroupWisePurchase,
  useGroupWiseSale,
  usePurchaseReturnsSummary,
  usePurchasesSettlement,
  usePurchasesSummary,
  useRejectSaleReturn,
  useSaleReturns,
  useSaleReturnsSummary,
  useSalesOrders,
  useSalesSettlement,
  useSalesSummary,
  useUpdateSalesOrderStatus,
} from '@/api/hooks/useSales';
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
  RankedBarList,
  SectionHeader,
  SegmentedControl,
} from '@/components/ui';
import { formatShortDate } from '@/lib/dates';
import { formatINR, formatNumber } from '@/lib/format';

type SalesTab = 'sales' | 'purchases' | 'returns' | 'discounts' | 'orders';

const TAB_OPTIONS: ReadonlyArray<{ id: SalesTab; label: string }> = [
  { id: 'sales', label: 'Sales' },
  { id: 'purchases', label: 'Purchases' },
  { id: 'returns', label: 'Returns' },
  { id: 'discounts', label: 'Discounts' },
  { id: 'orders', label: 'Orders' },
];

const DONUT_COLORS = ['#3D632C', '#0EA5E9', '#F59E0B', '#6366F1', '#14B8A6', '#64748B'];

function SettlementDonut({ data }: { data: SettlementSlice[] }) {
  return (
    <Card>
      <div className="flex flex-col items-center gap-4 xs:flex-row">
        <div className="h-40 w-40 shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="amount"
                nameKey="mode"
                innerRadius={44}
                outerRadius={68}
                paddingAngle={2}
              >
                {data.map((entry, idx) => (
                  <Cell key={entry.id} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: 'none',
                  backgroundColor: 'rgba(15, 23, 42, 0.94)',
                  color: '#fff',
                  fontSize: 12,
                }}
                formatter={(val: number) => formatINR(val)}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="w-full min-w-0 flex-1 space-y-2">
          {data.map((slice, idx) => (
            <div key={slice.id} className="flex items-center justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
                />
                <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                  {slice.mode}
                </span>
              </div>
              <div className="shrink-0 text-right">
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  <AmountText value={slice.amount} compact />
                </span>
                {slice.percentage !== undefined && (
                  <span className="ml-1.5 text-[11px] text-slate-500 tabular-nums">
                    {slice.percentage.toFixed(0)}%
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

export function SalesPage() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const paramTab = searchParams.get('tab') as SalesTab | null;

  const [tab, setTab] = useState<SalesTab>(
    paramTab && ['sales', 'purchases', 'returns', 'discounts', 'orders'].includes(paramTab)
      ? paramTab
      : 'sales'
  );
  const [orderStatusFilter, setOrderStatusFilter] = useState('');
  const [rejectTargetId, setRejectTargetId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('Return window exceeded');

  useEffect(() => {
    if (paramTab && ['sales', 'purchases', 'returns', 'discounts', 'orders'].includes(paramTab)) {
      setTab(paramTab);
    }
  }, [paramTab]);

  const handleTabChange = (next: SalesTab) => {
    setTab(next);
    setSearchParams(next === 'sales' ? {} : { tab: next }, { replace: true });
  };

  const salesSummaryQ = useSalesSummary(tab === 'sales');
  const salesSettleQ = useSalesSettlement(tab === 'sales');
  const groupSaleQ = useGroupWiseSale(tab === 'sales');

  const purchSummaryQ = usePurchasesSummary(tab === 'purchases');
  const purchSettleQ = usePurchasesSettlement(tab === 'purchases');
  const groupPurchQ = useGroupWisePurchase(tab === 'purchases');

  const saleReturnsQ = useSaleReturnsSummary(tab === 'returns');
  const purchReturnsQ = usePurchaseReturnsSummary(tab === 'returns');
  const returnRequestsQ = useSaleReturns(tab === 'returns');
  const approveReturnM = useApproveSaleReturn();
  const rejectReturnM = useRejectSaleReturn();

  const discountsQ = useDiscountsReport(tab === 'discounts');

  const ordersQ = useSalesOrders(orderStatusFilter || undefined, tab === 'orders');
  const updateOrderStatusM = useUpdateSalesOrderStatus();

  const handleRefresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.sales.all });

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="space-y-4">
        <SegmentedControl options={TAB_OPTIONS} value={tab} onChange={handleTabChange} scrollable />

        {/* Sales Summary + Settlement + Group-Wise */}
        {tab === 'sales' && (
          <div className="space-y-5">
            {salesSummaryQ.isLoading ? (
              <KpiGridSkeleton count={3} />
            ) : salesSummaryQ.isError ? (
              <ErrorState error={salesSummaryQ.error} onRetry={() => void salesSummaryQ.refetch()} />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <KpiCard
                  label="Total Sales"
                  value={salesSummaryQ.data?.totalAmount ?? 0}
                  highlight
                  className="col-span-2"
                  subtitle={`${formatNumber(salesSummaryQ.data?.count ?? 0)} active day(s)`}
                />
                <KpiCard label="Avg. Daily Sales" value={salesSummaryQ.data?.averageValue ?? 0} />
                <KpiCard label="Discounts" value={salesSummaryQ.data?.discountAmount ?? 0} />
              </div>
            )}

            <section className="space-y-2.5">
              <SectionHeader title="Sales Settlement Breakdown" />
              {salesSettleQ.isLoading ? (
                <ListSkeleton rows={3} />
              ) : salesSettleQ.isError ? (
                <ErrorState error={salesSettleQ.error} onRetry={() => void salesSettleQ.refetch()} />
              ) : !salesSettleQ.data?.length ? (
                <EmptyState title="No settlement data" />
              ) : (
                <SettlementDonut data={salesSettleQ.data} />
              )}
            </section>

            <section className="space-y-2.5">
              <SectionHeader title="Category-Wise Sales" />
              {groupSaleQ.isLoading ? (
                <ListSkeleton rows={4} />
              ) : groupSaleQ.isError ? (
                <ErrorState error={groupSaleQ.error} onRetry={() => void groupSaleQ.refetch()} />
              ) : !groupSaleQ.data?.length ? (
                <EmptyState title="No category sales" />
              ) : (
                <RankedBarList
                  items={groupSaleQ.data.map((g) => ({
                    id: g.id,
                    label: g.groupName,
                    sublabel: [
                      g.productCount !== undefined ? `${formatNumber(g.productCount)} items` : null,
                      g.sharePercent !== undefined ? `${g.sharePercent.toFixed(1)}% share` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || undefined,
                    value: g.amount,
                    secondaryCount: g.quantity,
                    secondaryUnit: 'units',
                  }))}
                />
              )}
            </section>
          </div>
        )}

        {/* Purchases Summary + Settlement + Group-Wise */}
        {tab === 'purchases' && (
          <div className="space-y-5">
            {purchSummaryQ.isLoading ? (
              <KpiGridSkeleton count={3} />
            ) : purchSummaryQ.isError ? (
              <ErrorState error={purchSummaryQ.error} onRetry={() => void purchSummaryQ.refetch()} />
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <KpiCard
                  label="Total Purchases"
                  value={purchSummaryQ.data?.totalAmount ?? 0}
                  highlight
                  className="col-span-2"
                  subtitle={`${formatNumber(purchSummaryQ.data?.count ?? 0)} active day(s)`}
                />
                <KpiCard label="Avg. Daily Purchases" value={purchSummaryQ.data?.averageValue ?? 0} />
                <KpiCard label="Tax Amount" value={purchSummaryQ.data?.taxAmount ?? 0} />
              </div>
            )}

            <section className="space-y-2.5">
              <SectionHeader title="Purchase Settlement Breakdown" />
              {purchSettleQ.isLoading ? (
                <ListSkeleton rows={3} />
              ) : purchSettleQ.isError ? (
                <ErrorState error={purchSettleQ.error} onRetry={() => void purchSettleQ.refetch()} />
              ) : !purchSettleQ.data?.length ? (
                <EmptyState title="No purchase settlement data" />
              ) : (
                <SettlementDonut data={purchSettleQ.data} />
              )}
            </section>

            <section className="space-y-2.5">
              <SectionHeader title="Category-Wise Purchases" />
              {groupPurchQ.isLoading ? (
                <ListSkeleton rows={4} />
              ) : groupPurchQ.isError ? (
                <ErrorState error={groupPurchQ.error} onRetry={() => void groupPurchQ.refetch()} />
              ) : !groupPurchQ.data?.length ? (
                <EmptyState title="No category purchases" />
              ) : (
                <RankedBarList
                  items={groupPurchQ.data.map((g) => ({
                    id: g.id,
                    label: g.groupName,
                    sublabel: [
                      g.productCount !== undefined ? `${formatNumber(g.productCount)} items` : null,
                      g.sharePercent !== undefined ? `${g.sharePercent.toFixed(1)}% share` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || undefined,
                    value: g.amount,
                    secondaryCount: g.quantity,
                    secondaryUnit: 'units',
                  }))}
                />
              )}
            </section>
          </div>
        )}

        {/* Sale & Purchase Returns + Pending Return Approvals */}
        {tab === 'returns' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-3">
              <KpiCard
                label="Sale Returns"
                value={saleReturnsQ.data?.totalAmount ?? 0}
                subtitle={`${saleReturnsQ.data?.count ?? 0} credit notes`}
                loading={saleReturnsQ.isLoading}
              />
              <KpiCard
                label="Purchase Returns"
                value={purchReturnsQ.data?.totalAmount ?? 0}
                subtitle={`${purchReturnsQ.data?.count ?? 0} debit notes`}
                loading={purchReturnsQ.isLoading}
              />
            </div>

            <section className="space-y-2.5">
              <SectionHeader title="Sale Returns Summary" />
              {saleReturnsQ.isLoading ? (
                <ListSkeleton rows={3} />
              ) : saleReturnsQ.isError ? (
                <ErrorState error={saleReturnsQ.error} onRetry={() => void saleReturnsQ.refetch()} />
              ) : !saleReturnsQ.data?.items.length ? (
                <EmptyState title="No sale returns" />
              ) : (
                <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
                  {saleReturnsQ.data.items.map((item) => (
                    <ListRow
                      key={item.id}
                      title={item.partyName}
                      subtitle={`${item.referenceNo} · ${formatShortDate(item.date)}${
                        item.reason ? ` · ${item.reason}` : ''
                      }`}
                      rightTop={<AmountText value={item.amount} />}
                    />
                  ))}
                </Card>
              )}
            </section>

            <section className="space-y-2.5">
              <SectionHeader title="Purchase Returns Summary" />
              {purchReturnsQ.isLoading ? (
                <ListSkeleton rows={3} />
              ) : purchReturnsQ.isError ? (
                <ErrorState
                  error={purchReturnsQ.error}
                  onRetry={() => void purchReturnsQ.refetch()}
                />
              ) : !purchReturnsQ.data?.items.length ? (
                <EmptyState title="No purchase returns" />
              ) : (
                <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
                  {purchReturnsQ.data.items.map((item) => (
                    <ListRow
                      key={item.id}
                      title={item.partyName}
                      subtitle={`${item.referenceNo} · ${formatShortDate(item.date)}${
                        item.reason ? ` · ${item.reason}` : ''
                      }`}
                      rightTop={<AmountText value={item.amount} />}
                    />
                  ))}
                </Card>
              )}
            </section>

            {Boolean(returnRequestsQ.data?.length) && (
              <section className="space-y-2.5">
                <SectionHeader title="Customer Return Approvals" />
                <div className="space-y-2.5">
                  {returnRequestsQ.data!.map((ret) => {
                    const isPending = ret.status.toLowerCase() === 'pending';
                    return (
                      <Card key={ret.id} className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                {ret.customerName}
                              </h3>
                              <Badge variant={isPending ? 'amber' : 'emerald'}>{ret.status}</Badge>
                            </div>
                            <p className="text-xs text-slate-500">
                              Sale #{ret.saleId} · {formatShortDate(ret.returnDate)} · {ret.reason}
                            </p>
                          </div>
                          <AmountText value={ret.refundAmount} className="text-sm font-bold" />
                        </div>
                        {isPending && (
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => approveReturnM.mutate(ret.id)}
                              className="tap-press flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-xs font-semibold text-white"
                            >
                              <Check className="h-4 w-4" />
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() => setRejectTargetId(ret.id)}
                              className="tap-press flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50 text-xs font-semibold text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
                            >
                              <X className="h-4 w-4" />
                              Reject
                            </button>
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Discounts */}
        {tab === 'discounts' && (
          <div className="space-y-4">
            {discountsQ.isLoading ? (
              <ListSkeleton rows={4} />
            ) : discountsQ.isError ? (
              <ErrorState error={discountsQ.error} onRetry={() => void discountsQ.refetch()} />
            ) : !discountsQ.data?.length ? (
              <EmptyState title="No discounts in this period" />
            ) : (
              <>
                <KpiCard
                  label="Total Discounts Granted"
                  value={discountsQ.data.reduce((s, d) => s + d.discountAmount, 0)}
                  subtitle={`${discountsQ.data.length} discounted invoices`}
                  highlight
                />
                <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
                  {discountsQ.data.map((d) => (
                    <ListRow
                      key={d.id}
                      title={d.customerName}
                      subtitle={`${d.invoiceNo} · ${formatShortDate(d.date)}${
                        d.approvedBy ? ` · ${d.approvedBy}` : ''
                      }`}
                      badge={
                        d.discountPercent !== undefined ? (
                          <Badge variant="amber">{d.discountPercent}% off</Badge>
                        ) : undefined
                      }
                      rightTop={<AmountText value={-d.discountAmount} />}
                      rightBottom={
                        <span>
                          Bill <AmountText value={d.billAmount} />
                        </span>
                      }
                    />
                  ))}
                </Card>
              </>
            )}
          </div>
        )}

        {/* Customer Sales Orders Pipeline */}
        {tab === 'orders' && (
          <div className="space-y-3">
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { id: '', label: 'All' },
                { id: 'Pending', label: 'Pending' },
                { id: 'Packed', label: 'Packed' },
                { id: 'Shipped', label: 'Shipped' },
              ].map((st) => (
                <button
                  key={st.id || 'all'}
                  type="button"
                  onClick={() => setOrderStatusFilter(st.id)}
                  className={`tap-press min-h-[38px] shrink-0 rounded-full px-3.5 text-xs font-semibold ${
                    orderStatusFilter === st.id
                      ? 'bg-olive-600 text-white'
                      : 'bg-slate-200/70 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {ordersQ.isLoading ? (
              <ListSkeleton rows={4} />
            ) : ordersQ.isError ? (
              <ErrorState error={ordersQ.error} onRetry={() => void ordersQ.refetch()} />
            ) : !ordersQ.data?.length ? (
              <EmptyState title="No sales orders" />
            ) : (
              <div className="space-y-2.5">
                {ordersQ.data.map((order) => (
                  <Card key={order.id} className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                            {order.orderNumber}
                          </h3>
                          <Badge variant={order.status === 'Shipped' ? 'emerald' : 'olive'}>
                            {order.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-slate-500">
                          Customer #{order.customerId} · {formatShortDate(order.date)}
                        </p>
                      </div>
                      <AmountText value={order.amount} className="text-sm font-bold" />
                    </div>
                    {order.status.toLowerCase() === 'packed' && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatusM.mutate([order.id])}
                        className="tap-press flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-olive-600 text-xs font-semibold text-white"
                      >
                        <Truck className="h-4 w-4" />
                        Mark Shipped
                      </button>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <BottomSheet
        open={rejectTargetId !== null}
        onClose={() => setRejectTargetId(null)}
        title="Reject Sale Return"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (rejectTargetId !== null) {
              rejectReturnM.mutate(
                { requestId: rejectTargetId, reason: rejectReason.trim() || 'Rejected' },
                { onSuccess: () => setRejectTargetId(null) }
              );
            }
          }}
          className="space-y-3"
        >
          <input
            type="text"
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            className="min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm dark:border-slate-700 dark:bg-slate-950"
            required
          />
          <button
            type="submit"
            className="tap-press min-h-[46px] w-full rounded-xl bg-red-600 text-sm font-semibold text-white"
          >
            Confirm Reject
          </button>
        </form>
      </BottomSheet>
    </PullToRefresh>
  );
}
