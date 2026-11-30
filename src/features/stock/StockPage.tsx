import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle } from 'lucide-react';
import { useState } from 'react';
import {
  useBatchExpired,
  useCurrentStocks,
  useProductRankings,
  useProductRevenueRankings,
  useStockValues,
} from '@/api/hooks/useInventory';
import { queryKeys } from '@/api/queryKeys';
import {
  AmountText,
  Badge,
  Card,
  EmptyState,
  ErrorState,
  KpiCard,
  KpiGridSkeleton,
  ListRow,
  ListSkeleton,
  PullToRefresh,
  RankedBarList,
  SearchInput,
  SegmentedControl,
} from '@/components/ui';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { formatShortDate } from '@/lib/dates';
import { formatNumber } from '@/lib/format';

type StockTab = 'current' | 'qty' | 'revenue' | 'expiry';

const STOCK_TABS: ReadonlyArray<{ id: StockTab; label: string }> = [
  { id: 'current', label: 'Current' },
  { id: 'qty', label: 'Top Qty' },
  { id: 'revenue', label: 'Top Revenue' },
  { id: 'expiry', label: 'Expiry' },
];

export function StockPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<StockTab>('current');
  const [search, setSearch] = useState('');
  const [onlyNegative, setOnlyNegative] = useState(false);
  const debouncedSearch = useDebouncedValue(search, 300);

  const valuationQ = useStockValues();
  const stocksQ = useCurrentStocks(debouncedSearch || undefined, onlyNegative);
  const qtyRankQ = useProductRankings(tab === 'qty');
  const revRankQ = useProductRevenueRankings(tab === 'revenue');
  const expiryQ = useBatchExpired(tab === 'expiry');

  const handleRefresh = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.inventory.all });

  const filteredStocks = (stocksQ.data ?? []).filter((item) =>
    debouncedSearch
      ? item.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        (item.sku?.toLowerCase().includes(debouncedSearch.toLowerCase()) ?? false)
      : true
  );

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="space-y-4">
        {valuationQ.isLoading ? (
          <KpiGridSkeleton count={3} />
        ) : valuationQ.isError ? (
          <ErrorState
            title="Stock valuation unavailable"
            error={valuationQ.error}
            onRetry={() => void valuationQ.refetch()}
          />
        ) : (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <KpiCard
                label="Total Stock Valuation (Retail)"
                value={valuationQ.data?.totalRetailValue ?? 0}
                highlight
                className="col-span-2"
                subtitle="Current batch stock × selling price"
              />
              <KpiCard
                label="Total Units in Stock"
                value={valuationQ.data?.totalUnits ?? 0}
                isCurrency={false}
              />
              <KpiCard
                label="Tracked SKUs"
                value={valuationQ.data?.skuCount ?? filteredStocks.length}
                isCurrency={false}
              />
            </div>
          </div>
        )}

        <SegmentedControl options={STOCK_TABS} value={tab} onChange={setTab} />

        {tab === 'current' && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search title or SKU…"
                ariaLabel="Search stock items"
                className="flex-1"
              />
              <button
                type="button"
                onClick={() => setOnlyNegative((v) => !v)}
                className={`tap-press min-h-[44px] shrink-0 rounded-xl border px-3 text-xs font-semibold ${
                  onlyNegative
                    ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300'
                    : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                Negative
              </button>
            </div>

            {stocksQ.isLoading ? (
              <ListSkeleton rows={6} />
            ) : stocksQ.isError ? (
              <ErrorState error={stocksQ.error} onRetry={() => void stocksQ.refetch()} />
            ) : !filteredStocks.length ? (
              <EmptyState title="No matching stock items" />
            ) : (
              <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredStocks.map((item) => {
                  const isLow = item.minStock !== undefined && item.minStock > 0 && item.quantity <= item.minStock;
                  const resolvedValue =
                    item.stockValue > 0
                      ? item.stockValue
                      : (valuationQ.data?.byProductId?.[item.id] ?? 0);
                  return (
                    <ListRow
                      key={item.id}
                      title={item.name}
                      subtitle={[
                        item.sku,
                        item.category,
                        item.minStock !== undefined ? `Min ${item.minStock}` : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                      badge={
                        item.quantity <= 0 ? (
                          <Badge variant="red">Out</Badge>
                        ) : isLow ? (
                          <Badge variant="amber">Low</Badge>
                        ) : undefined
                      }
                      rightTop={`${formatNumber(item.quantity)} ${item.unit}`}
                      rightBottom={
                        resolvedValue > 0 ? <AmountText value={resolvedValue} compact /> : undefined
                      }
                    />
                  );
                })}
              </Card>
            )}
          </div>
        )}

        {tab === 'qty' && (
          <div>
            {qtyRankQ.isLoading ? (
              <ListSkeleton rows={5} />
            ) : qtyRankQ.isError ? (
              <ErrorState error={qtyRankQ.error} onRetry={() => void qtyRankQ.refetch()} />
            ) : !qtyRankQ.data?.length ? (
              <EmptyState title="No product quantity rankings" />
            ) : (
              <RankedBarList
                isCurrency={false}
                items={qtyRankQ.data.map((p) => ({
                  id: p.id,
                  label: p.name,
                  sublabel: p.category,
                  value: p.quantity,
                }))}
              />
            )}
          </div>
        )}

        {tab === 'revenue' && (
          <div>
            {revRankQ.isLoading ? (
              <ListSkeleton rows={5} />
            ) : revRankQ.isError ? (
              <ErrorState error={revRankQ.error} onRetry={() => void revRankQ.refetch()} />
            ) : !revRankQ.data?.length ? (
              <EmptyState title="No product revenue rankings" />
            ) : (
              <RankedBarList
                items={revRankQ.data.map((p) => ({
                  id: p.id,
                  label: p.name,
                  sublabel: p.category,
                  value: p.revenue,
                  secondaryCount: p.quantity,
                  secondaryUnit: 'units',
                }))}
              />
            )}
          </div>
        )}

        {tab === 'expiry' && (
          <div className="space-y-3">
            {expiryQ.isLoading ? (
              <ListSkeleton rows={4} />
            ) : expiryQ.isError ? (
              <ErrorState error={expiryQ.error} onRetry={() => void expiryQ.refetch()} />
            ) : !expiryQ.data?.length ? (
              <EmptyState title="No expired or near-expiry batches" />
            ) : (
              <>
                <Card className="flex items-center gap-3 border-amber-200 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/30">
                  <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                  <p className="text-xs font-medium text-amber-900 dark:text-amber-200">
                    {expiryQ.data.length} batch expiry alert(s)
                  </p>
                </Card>
                <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
                  {expiryQ.data.map((b) => (
                    <ListRow
                      key={b.id}
                      title={b.productName}
                      subtitle={`Batch ${b.batchNumber} · Exp ${formatShortDate(b.expiryDate)}`}
                      badge={<Badge variant={b.daysLeft <= 0 ? 'red' : 'amber'}>{b.status}</Badge>}
                      rightTop={`${formatNumber(b.quantity)} left`}
                    />
                  ))}
                </Card>
              </>
            )}
          </div>
        )}
      </div>
    </PullToRefresh>
  );
}
