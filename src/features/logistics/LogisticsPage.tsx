import { useQueryClient } from '@tanstack/react-query';
import { Phone } from 'lucide-react';
import { useState } from 'react';
import { useDeliveryBoys, useOrderDeliveries } from '@/api/hooks/useStaff';
import { queryKeys } from '@/api/queryKeys';
import {
  AmountText,
  Badge,
  Card,
  EmptyState,
  ErrorState,
  KpiCard,
  ListRow,
  ListSkeleton,
  PullToRefresh,
  SegmentedControl,
} from '@/components/ui';
import { formatShortDate } from '@/lib/dates';

type LogisticsTab = 'deliveries' | 'riders';

function deliveryStatusVariant(status: string): 'emerald' | 'amber' | 'olive' | 'slate' {
  const s = status.toLowerCase();
  if (s.includes('deliver')) return 'emerald';
  if (s.includes('out') || s.includes('pick') || s.includes('transit')) return 'olive';
  if (s.includes('pend')) return 'amber';
  return 'slate';
}

export function LogisticsPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<LogisticsTab>('deliveries');

  const deliveriesQ = useOrderDeliveries();
  const ridersQ = useDeliveryBoys();

  const handleRefresh = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.logistics.all });

  const deliveries = deliveriesQ.data ?? [];
  const inTransitCount = deliveries.filter(
    (d) => !d.status.toLowerCase().includes('deliver')
  ).length;
  const totalDeliveryValue = deliveries.reduce((s, d) => s + d.orderAmount, 0);

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <KpiCard
            label="Total Assigned Order Value"
            value={totalDeliveryValue}
            subtitle={`${deliveries.length} delivery assignment(s) · ${inTransitCount} active`}
            highlight
            loading={deliveriesQ.isLoading}
            className="col-span-2"
          />
          <KpiCard
            label="Active Deliveries"
            value={inTransitCount}
            isCurrency={false}
            loading={deliveriesQ.isLoading}
          />
          <KpiCard
            label="Delivery Riders"
            value={ridersQ.data?.length ?? 0}
            isCurrency={false}
            loading={ridersQ.isLoading}
          />
        </div>

        <SegmentedControl
          options={[
            { id: 'deliveries', label: 'Order Deliveries' },
            { id: 'riders', label: 'Delivery Riders' },
          ]}
          value={tab}
          onChange={setTab}
        />

        {tab === 'deliveries' && (
          <div>
            {deliveriesQ.isLoading ? (
              <ListSkeleton rows={4} />
            ) : deliveriesQ.isError ? (
              <ErrorState
                error={deliveriesQ.error}
                onRetry={() => void deliveriesQ.refetch()}
              />
            ) : !deliveries.length ? (
              <EmptyState title="No order deliveries found" />
            ) : (
              <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
                {deliveries.map((ord) => (
                  <ListRow
                    key={ord.id}
                    title={`Order #${ord.orderId}`}
                    subtitle={[
                      `Rider: ${ord.deliveryBoyName}`,
                      ord.assignedAt ? formatShortDate(ord.assignedAt) : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                    badge={<Badge variant={deliveryStatusVariant(ord.status)}>{ord.status}</Badge>}
                    rightTop={
                      ord.orderAmount > 0 ? <AmountText value={ord.orderAmount} /> : undefined
                    }
                  />
                ))}
              </Card>
            )}
          </div>
        )}

        {tab === 'riders' && (
          <div>
            {ridersQ.isLoading ? (
              <ListSkeleton rows={4} />
            ) : ridersQ.isError ? (
              <ErrorState error={ridersQ.error} onRetry={() => void ridersQ.refetch()} />
            ) : !ridersQ.data?.length ? (
              <EmptyState title="No delivery personnel found" />
            ) : (
              <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
                {ridersQ.data.map((r) => (
                  <ListRow
                    key={r.id}
                    title={r.name}
                    subtitle={r.mobile || 'Delivery personnel'}
                    badge={
                      <Badge variant={r.status.toLowerCase().includes('delivery') ? 'olive' : 'slate'}>
                        {r.status}
                      </Badge>
                    }
                    rightTop={
                      r.mobile ? (
                        <a
                          href={`tel:${r.mobile}`}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-olive-50 px-2.5 text-xs font-semibold text-olive-700 dark:bg-olive-950/60 dark:text-olive-300"
                        >
                          <Phone className="h-3.5 w-3.5" />
                          Call
                        </a>
                      ) : undefined
                    }
                  />
                ))}
              </Card>
            )}
          </div>
        )}
      </div>
    </PullToRefresh>
  );
}
