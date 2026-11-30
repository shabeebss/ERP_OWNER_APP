import { useQueryClient } from '@tanstack/react-query';
import { Calendar } from 'lucide-react';
import { useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { RecentTransaction } from '@/api/adapters/dashboard';
import {
  useBestSellingProducts,
  useDashboardCustomerCount,
  useDashboardNewCustomerCount,
  useDashboardRevenue,
  useDashboardSaleOverview,
  useDashboardTotalPurchases,
  useDashboardTotalSales,
  useRecentPurchases,
  useRecentSales,
} from '@/api/hooks/useDashboard';
import { queryKeys } from '@/api/queryKeys';
import {
  AmountText,
  Badge,
  BottomSheet,
  Card,
  ChartSkeleton,
  EmptyState,
  ErrorState,
  KpiCard,
  ListRow,
  ListSkeleton,
  PullToRefresh,
  RankedBarList,
  SectionHeader,
  SegmentedControl,
} from '@/components/ui';
import { formatRangeLabel, formatShortDate } from '@/lib/dates';
import { formatINR, formatNumber } from '@/lib/format';
import { useAuthStore } from '@/store/authStore';
import { useFilterStore } from '@/store/filterStore';
import { useUIStore } from '@/store/uiStore';

type ChartMetric = 'totalAmount' | 'totalSales' | 'unitsSold';

const METRIC_OPTIONS: ReadonlyArray<{ id: ChartMetric; label: string }> = [
  { id: 'totalAmount', label: 'Amount (₹)' },
  { id: 'totalSales', label: 'Bills' },
  { id: 'unitsSold', label: 'Units' },
];

export function DashboardPage() {
  const queryClient = useQueryClient();
  const user = useAuthStore((s) => s.user);
  const { fromDate, toDate, label: periodLabel } = useFilterStore();
  const setDateSheetOpen = useUIStore((s) => s.setDateSheetOpen);

  const [chartMetric, setChartMetric] = useState<ChartMetric>('totalAmount');
  const [selectedSale, setSelectedSale] = useState<RecentTransaction | null>(null);

  const revenueQ = useDashboardRevenue();
  const totalSalesQ = useDashboardTotalSales();
  const totalPurchasesQ = useDashboardTotalPurchases();
  const customerCountQ = useDashboardCustomerCount();
  const newCustomerCountQ = useDashboardNewCustomerCount();
  const overviewQ = useDashboardSaleOverview();
  const bestSellersQ = useBestSellingProducts();
  const recentSalesQ = useRecentSales();
  const recentPurchasesQ = useRecentPurchases();

  const handleRefresh = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.dashboard.all });

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="space-y-5">
        {/* Executive Header */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="min-w-0">
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Olive Publications
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Executive Overview · {user?.name || 'Administrator'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setDateSheetOpen(true)}
            className="tap-press inline-flex shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-soft hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            <Calendar className="h-3.5 w-3.5 text-olive-600 dark:text-olive-400" />
            <span>{periodLabel}</span>
          </button>
        </div>

        {/* KPI Cards */}
        <section aria-label="Key performance metrics" className="space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Business Performance Summary
            </h3>
            <span className="text-[11px] font-medium text-slate-400">
              {formatRangeLabel(fromDate, toDate)}
            </span>
          </div>

          {revenueQ.isError ? (
            <ErrorState
              title="Revenue unavailable"
              error={revenueQ.error}
              onRetry={() => void revenueQ.refetch()}
            />
          ) : (
            <KpiCard
              label="Total Revenue"
              value={revenueQ.data?.value ?? 0}
              changePercent={revenueQ.data?.changePercent}
              subtitle={revenueQ.data?.subtitle || 'Gross revenue (last 30 days)'}
              loading={revenueQ.isLoading}
              highlight
            />
          )}

          <div className="grid grid-cols-2 gap-3">
            {totalSalesQ.isError ? (
              <ErrorState
                title="Sales failed"
                error={totalSalesQ.error}
                onRetry={() => void totalSalesQ.refetch()}
              />
            ) : (
              <KpiCard
                label="Total Sales Orders"
                value={totalSalesQ.data?.value ?? 0}
                isCurrency={false}
                changePercent={totalSalesQ.data?.changePercent}
                subtitle="Completed orders"
                loading={totalSalesQ.isLoading}
              />
            )}

            {totalPurchasesQ.isError ? (
              <ErrorState
                title="Purchases failed"
                error={totalPurchasesQ.error}
                onRetry={() => void totalPurchasesQ.refetch()}
              />
            ) : (
              <KpiCard
                label="Total Purchases"
                value={totalPurchasesQ.data?.value ?? 0}
                isCurrency={false}
                changePercent={totalPurchasesQ.data?.changePercent}
                subtitle="Inward purchase bills"
                loading={totalPurchasesQ.isLoading}
              />
            )}

            {customerCountQ.isError ? (
              <ErrorState
                title="Customers failed"
                error={customerCountQ.error}
                onRetry={() => void customerCountQ.refetch()}
              />
            ) : (
              <KpiCard
                label="Total Customers"
                value={customerCountQ.data?.value ?? 0}
                isCurrency={false}
                changePercent={customerCountQ.data?.changePercent}
                subtitle="Client accounts"
                loading={customerCountQ.isLoading}
              />
            )}

            {newCustomerCountQ.isError ? (
              <ErrorState
                title="New customers failed"
                error={newCustomerCountQ.error}
                onRetry={() => void newCustomerCountQ.refetch()}
              />
            ) : (
              <KpiCard
                label="New Customers"
                value={newCustomerCountQ.data?.value ?? 0}
                isCurrency={false}
                changePercent={newCustomerCountQ.data?.changePercent}
                subtitle="Last 30 days"
                loading={newCustomerCountQ.isLoading}
              />
            )}
          </div>
        </section>

        {/* Sales Overview Chart */}
        <section aria-label="Sales overview chart" className="space-y-2.5">
          <SectionHeader title="Sales Overview" subtitle="Monthly performance" />
          {overviewQ.isLoading ? (
            <ChartSkeleton />
          ) : overviewQ.isError ? (
            <ErrorState
              title="Sales overview unavailable"
              error={overviewQ.error}
              onRetry={() => void overviewQ.refetch()}
            />
          ) : !overviewQ.data?.length ? (
            <EmptyState title="No overview data" />
          ) : (
            <Card>
              <SegmentedControl
                options={METRIC_OPTIONS}
                value={chartMetric}
                onChange={setChartMetric}
                className="mb-4"
              />
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={overviewQ.data}
                    margin={{ top: 6, right: 6, left: -12, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="oliveSalesGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3D632C" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#3D632C" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#64748b' }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: number) =>
                        chartMetric === 'totalAmount'
                          ? formatINR(v, { compact: true })
                          : formatNumber(v, true)
                      }
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: '1px solid rgba(148,163,184,0.25)',
                        backgroundColor: 'rgba(15, 23, 42, 0.94)',
                        color: '#f8fafc',
                        fontSize: 12,
                      }}
                      formatter={(val: number) => [
                        chartMetric === 'totalAmount' ? formatINR(val) : formatNumber(val),
                        chartMetric === 'totalAmount'
                          ? 'Amount'
                          : chartMetric === 'totalSales'
                            ? 'Bills'
                            : 'Units',
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey={chartMetric}
                      stroke="#3D632C"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#oliveSalesGrad)"
                      activeDot={{ r: 4, fill: '#3D632C', stroke: '#fff', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}
        </section>

        {/* Best-Selling Products */}
        {(() => {
          const bestSellers = bestSellersQ.data ?? [];
          const hasRevenue = bestSellers.some((item) => item.totalRevenue > 0);
          return (
            <section aria-label="Best-selling products" className="space-y-2.5">
              <SectionHeader
                title="Best-Selling Products"
                subtitle={hasRevenue ? 'Top 5 by revenue' : 'Top 5 by units sold'}
                to="/stock"
                actionLabel="All stock"
              />
              {bestSellersQ.isLoading ? (
                <ListSkeleton rows={4} />
              ) : bestSellersQ.isError ? (
                <ErrorState
                  title="Best sellers unavailable"
                  error={bestSellersQ.error}
                  onRetry={() => void bestSellersQ.refetch()}
                />
              ) : !bestSellers.length ? (
                <EmptyState title="No product sales yet" />
              ) : (
                <RankedBarList
                  isCurrency={hasRevenue}
                  items={bestSellers.slice(0, 5).map((item) => ({
                    id: item.productId,
                    label: item.description || item.alias,
                    sublabel:
                      item.description && item.alias && item.description !== item.alias
                        ? item.alias
                        : undefined,
                    value: hasRevenue ? item.totalRevenue : item.totalSoldQuantity,
                    valueSuffix: hasRevenue ? undefined : 'units',
                    barPercent: hasRevenue ? undefined : item.percentageValue,
                    secondaryCount: hasRevenue ? item.totalSoldQuantity : undefined,
                    secondaryUnit: 'units',
                    secondaryText: !hasRevenue && item.percentage ? `${item.percentage} share` : undefined,
                  }))}
                />
              )}
            </section>
          );
        })()}

        {/* Recent Sales */}
        <section aria-label="Recent sales" className="space-y-2.5">
          <SectionHeader title="Recent Sales" to="/sales" actionLabel="View all" />
          {recentSalesQ.isLoading ? (
            <ListSkeleton rows={4} />
          ) : recentSalesQ.isError ? (
            <ErrorState
              title="Recent sales unavailable"
              error={recentSalesQ.error}
              onRetry={() => void recentSalesQ.refetch()}
            />
          ) : !recentSalesQ.data?.length ? (
            <EmptyState title="No recent sales" />
          ) : (
            <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentSalesQ.data.slice(0, 5).map((tx) => (
                <ListRow
                  key={tx.id}
                  onClick={tx.details.length ? () => setSelectedSale(tx) : undefined}
                  title={tx.partyName}
                  subtitle={`#${tx.invoice}${
                    tx.voucherNumber ? ` · Vch ${tx.voucherNumber}` : ''
                  } · ${formatShortDate(tx.date)}`}
                  badge={
                    <Badge variant={tx.status.toLowerCase() === 'completed' ? 'emerald' : 'olive'}>
                      {tx.status}
                    </Badge>
                  }
                  rightTop={<AmountText value={tx.amount} />}
                  rightBottom={tx.paymentMode}
                />
              ))}
            </Card>
          )}
        </section>

        {/* Recent Purchases */}
        <section aria-label="Recent purchases" className="space-y-2.5">
          <SectionHeader
            title="Recent Purchases"
            to="/sales?tab=purchases"
            actionLabel="View all"
          />
          {recentPurchasesQ.isLoading ? (
            <ListSkeleton rows={4} />
          ) : recentPurchasesQ.isError ? (
            <ErrorState
              title="Recent purchases unavailable"
              error={recentPurchasesQ.error}
              onRetry={() => void recentPurchasesQ.refetch()}
            />
          ) : !recentPurchasesQ.data?.length ? (
            <EmptyState title="No recent purchases" />
          ) : (
            <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentPurchasesQ.data.slice(0, 5).map((tx) => (
                <ListRow
                  key={tx.id}
                  title={tx.partyName}
                  subtitle={`#${tx.invoice} · ${formatShortDate(tx.date)}`}
                  badge={<Badge variant="slate">{tx.status}</Badge>}
                  rightTop={<AmountText value={tx.amount} />}
                  rightBottom={tx.paymentMode}
                />
              ))}
            </Card>
          )}
        </section>
      </div>

      {/* Invoice Line Items Sheet */}
      <BottomSheet
        open={Boolean(selectedSale)}
        onClose={() => setSelectedSale(null)}
        title={`Invoice #${selectedSale?.invoice ?? ''}`}
        subtitle={
          selectedSale
            ? `${selectedSale.partyName} · ${formatShortDate(selectedSale.date)}`
            : undefined
        }
      >
        {selectedSale && (
          <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
            {selectedSale.details.map((line, i) => (
              <ListRow
                key={`${line.productId}-${i}`}
                title={line.productAlias}
                subtitle={`${line.quantity} ${line.unitName} × ${formatINR(line.price)}`}
                rightTop={<AmountText value={line.total} decimals />}
              />
            ))}
          </Card>
        )}
      </BottomSheet>
    </PullToRefresh>
  );
}
