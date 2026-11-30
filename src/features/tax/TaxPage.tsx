import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import type { TaxDetailData } from '@/api/adapters/tax';
import { useTaxIn, useTaxOut, useTaxSummary } from '@/api/hooks/useTax';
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
  SectionHeader,
  SegmentedControl,
} from '@/components/ui';
import { formatShortDate } from '@/lib/dates';
import { formatINR } from '@/lib/format';

type TaxTab = 'summary' | 'tax_in' | 'tax_out';

function TaxDetailView({ data, kind }: { data: TaxDetailData; kind: 'in' | 'out' }) {
  if (!data.slabs.length && !data.transactions.length) {
    return <EmptyState title={kind === 'in' ? 'No input tax entries' : 'No output tax entries'} />;
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <KpiCard
          label={kind === 'in' ? 'Total Input Tax' : 'Total Output Tax'}
          value={data.totalTax}
          highlight
          className="col-span-2"
          subtitle={`${data.transactionCount} ${kind === 'in' ? 'purchase bills' : 'sale invoices'} · Gross ${formatINR(data.totalAmount, { compact: true })}`}
        />
        <KpiCard label="Taxable Value" value={data.totalTaxable} />
        <KpiCard label="Gross Value" value={data.totalAmount} />
      </div>

      {data.slabs.length > 0 && (
        <section className="space-y-2.5">
          <SectionHeader title="Breakdown by Tax Rate" />
          <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.slabs.map((slab) => (
              <ListRow
                key={slab.id}
                title={slab.slabName}
                badge={<Badge variant="olive">{slab.ratePercent}%</Badge>}
                rightTop={<AmountText value={slab.taxAmount} />}
              />
            ))}
          </Card>
        </section>
      )}

      {data.transactions.length > 0 && (
        <section className="space-y-2.5">
          <SectionHeader title={kind === 'in' ? 'Purchase Tax Register' : 'Sales Tax Register'} />
          <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
            {data.transactions.map((txn) => (
              <ListRow
                key={txn.id}
                title={txn.partyName}
                subtitle={`${txn.referenceNo} · ${formatShortDate(txn.date)} · Taxable ${formatINR(txn.taxableAmount, { compact: true })}`}
                rightTop={<AmountText value={txn.taxAmount} />}
                rightBottom={`Total ${formatINR(txn.totalAmount, { compact: true })}`}
              />
            ))}
          </Card>
        </section>
      )}
    </div>
  );
}

export function TaxPage() {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<TaxTab>('summary');

  const summaryQ = useTaxSummary();
  const taxInQ = useTaxIn();
  const taxOutQ = useTaxOut();

  const handleRefresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.tax.all });

  const net = summaryQ.data?.netLiability ?? 0;
  const isCreditSurplus = net <= 0;
  const retAdj = summaryQ.data?.returnsAdjustment;

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="space-y-4">
        <SegmentedControl
          options={[
            { id: 'summary', label: 'GST Filing' },
            { id: 'tax_in', label: 'Input Tax' },
            { id: 'tax_out', label: 'Output Tax' },
          ]}
          value={tab}
          onChange={setTab}
        />

        {tab === 'summary' && (
          <div className="space-y-4">
            {summaryQ.isLoading ? (
              <KpiGridSkeleton count={3} />
            ) : summaryQ.isError ? (
              <ErrorState error={summaryQ.error} onRetry={() => void summaryQ.refetch()} />
            ) : (
              <>
                <Card
                  className={
                    isCreditSurplus
                      ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-950/30'
                      : 'border-amber-200 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/30'
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                      Net GST Position (Out − In)
                    </p>
                    <Badge variant={isCreditSurplus ? 'emerald' : 'amber'}>
                      {isCreditSurplus ? 'ITC Credit Surplus' : summaryQ.data?.filingStatus ?? 'Payable'}
                    </Badge>
                  </div>
                  <div className="mt-1.5 text-3xl font-bold">
                    <AmountText value={net} />
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {summaryQ.data?.filingStatus}
                  </p>
                </Card>

                <div className="grid grid-cols-2 gap-3">
                  <KpiCard
                    label="Output Tax (Sales)"
                    value={summaryQ.data?.outputTax ?? 0}
                    subtitle={`Taxable ${formatINR(summaryQ.data?.taxableOut ?? 0, { compact: true })}`}
                  />
                  <KpiCard
                    label="Input Tax (Purchases)"
                    value={summaryQ.data?.inputTax ?? 0}
                    subtitle={`Taxable ${formatINR(summaryQ.data?.taxableIn ?? 0, { compact: true })}`}
                  />
                </div>

                {retAdj && (retAdj.saleReturnTax > 0 || retAdj.purchaseReturnTax > 0) && (
                  <Card className="space-y-3">
                    <SectionHeader title="Return Tax Adjustments" />
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                        <p className="text-slate-400">Sale Return Tax</p>
                        <p className="mt-1 font-bold">
                          <AmountText value={retAdj.saleReturnTax} />
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                        <p className="text-slate-400">Purchase Return Tax</p>
                        <p className="mt-1 font-bold">
                          <AmountText value={retAdj.purchaseReturnTax} />
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                        <p className="text-slate-400">Net Out (After Ret.)</p>
                        <p className="mt-1 font-bold">
                          <AmountText value={retAdj.netOutputAfterReturns} />
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                        <p className="text-slate-400">Net In (After Ret.)</p>
                        <p className="mt-1 font-bold">
                          <AmountText value={retAdj.netInputAfterReturns} />
                        </p>
                      </div>
                    </div>
                  </Card>
                )}

                {Boolean(summaryQ.data?.breakdown.length) && (
                  <section className="space-y-2.5">
                    <SectionHeader title="Rate-Wise Tax Reconciliation" />
                    <Card padded={false} className="divide-y divide-slate-100 dark:divide-slate-800">
                      {summaryQ.data!.breakdown.map((row) => (
                        <div key={row.id} className="space-y-1.5 px-4 py-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                {row.taxName}
                              </span>
                              <Badge variant="olive">{row.ratePercent}%</Badge>
                            </div>
                            <AmountText value={row.netTax} className="text-sm font-bold" />
                          </div>
                          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                            <span>Out: {formatINR(row.outputTax)}</span>
                            <span>In: {formatINR(row.inputTax)}</span>
                          </div>
                        </div>
                      ))}
                    </Card>
                  </section>
                )}
              </>
            )}
          </div>
        )}

        {tab === 'tax_in' && (
          <div>
            {taxInQ.isLoading ? (
              <ListSkeleton rows={4} />
            ) : taxInQ.isError ? (
              <ErrorState error={taxInQ.error} onRetry={() => void taxInQ.refetch()} />
            ) : (
              taxInQ.data && <TaxDetailView data={taxInQ.data} kind="in" />
            )}
          </div>
        )}

        {tab === 'tax_out' && (
          <div>
            {taxOutQ.isLoading ? (
              <ListSkeleton rows={4} />
            ) : taxOutQ.isError ? (
              <ErrorState error={taxOutQ.error} onRetry={() => void taxOutQ.refetch()} />
            ) : (
              taxOutQ.data && <TaxDetailView data={taxOutQ.data} kind="out" />
            )}
          </div>
        )}
      </div>
    </PullToRefresh>
  );
}
