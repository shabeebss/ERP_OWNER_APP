import { useQueryClient } from '@tanstack/react-query';
import { BookOpen, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { AuthorRoyaltyItem } from '@/api/adapters/staff';
import { useAuthorRoyaltySummary } from '@/api/hooks/useStaff';
import { queryKeys } from '@/api/queryKeys';
import {
  AmountText,
  Badge,
  Card,
  EmptyState,
  ErrorState,
  KpiCard,
  KpiGridSkeleton,
  ListSkeleton,
  PullToRefresh,
  SearchInput,
} from '@/components/ui';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { formatShortDate } from '@/lib/dates';
import { formatNumber } from '@/lib/format';

function AuthorRoyaltyCard({ author }: { author: AuthorRoyaltyItem }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className="space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          {author.photoUrl ? (
            <img
              src={author.photoUrl}
              alt={author.authorName}
              className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-slate-200 dark:ring-slate-700"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-olive-100 text-sm font-bold text-olive-700 dark:bg-olive-950/70 dark:text-olive-300">
              {author.authorName.charAt(0).toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-slate-900 dark:text-slate-100">
              {author.authorName}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {author.totalProducts} book(s) · {formatNumber(author.totalUnitsSold)} units sold
            </p>
            {author.bio && (
              <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400 dark:text-slate-500">
                {author.bio}
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[11px] font-medium text-slate-500">Payable</p>
          <p className="text-base font-bold text-olive-700 dark:text-olive-400">
            <AmountText value={author.payableBalance} />
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs dark:bg-slate-800/60">
        <div>
          <span className="text-slate-500 dark:text-slate-400">Total Royalty: </span>
          <AmountText value={author.totalRoyaltyAmount} className="font-semibold" />
        </div>
        <div className="text-right">
          <span className="text-slate-500 dark:text-slate-400">Paid: </span>
          <AmountText
            value={Math.max(0, author.totalRoyaltyAmount - author.payableBalance)}
            className="font-semibold"
          />
        </div>
      </div>

      {author.products.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="flex min-h-[38px] w-full items-center justify-between rounded-xl px-2 text-xs font-semibold text-olive-700 hover:bg-olive-50/70 dark:text-olive-400 dark:hover:bg-olive-950/40"
          >
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5" />
              {expanded ? 'Hide' : 'View'} {author.products.length} product(s)
            </span>
            {expanded ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>

          {expanded && (
            <div className="mt-2 divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/60 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900/50">
              {author.products.map((prod) => (
                <div key={prod.productId} className="space-y-1 p-3 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      {prod.productName}
                    </p>
                    <Badge variant="olive">{prod.royaltyRate}%</Badge>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{formatNumber(prod.unitsSold)} units sold</span>
                    <AmountText
                      value={prod.productRoyaltyAmount}
                      className="font-semibold text-slate-800 dark:text-slate-200"
                    />
                  </div>
                  {(prod.agreementDate || prod.expiryDate) && (
                    <p className="text-[10px] text-slate-400">
                      Agreement: {formatShortDate(prod.agreementDate)} →{' '}
                      {formatShortDate(prod.expiryDate)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}

export function RoyaltiesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);

  const royaltyQ = useAuthorRoyaltySummary();

  const handleRefresh = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.staff.all });

  const filteredAuthors = (royaltyQ.data?.authors ?? []).filter((a) =>
    debouncedSearch
      ? a.authorName.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        a.products.some((p) => p.productName.toLowerCase().includes(debouncedSearch.toLowerCase()))
      : true
  );

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="space-y-4">
        {royaltyQ.isLoading ? (
          <KpiGridSkeleton count={3} />
        ) : royaltyQ.isError ? (
          <ErrorState error={royaltyQ.error} onRetry={() => void royaltyQ.refetch()} />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <KpiCard
              label="Total Payable Balance"
              value={royaltyQ.data?.totalPayableBalance ?? 0}
              highlight
              className="col-span-2"
              subtitle={`${royaltyQ.data?.totalAuthors ?? 0} authors · ${formatNumber(
                royaltyQ.data?.totalUnitsSold ?? 0
              )} units sold`}
            />
            <KpiCard
              label="Total Royalty Earned"
              value={royaltyQ.data?.totalRoyaltyAmount ?? 0}
            />
            <KpiCard
              label="Total Units Sold"
              value={royaltyQ.data?.totalUnitsSold ?? 0}
              isCurrency={false}
            />
          </div>
        )}

        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search author or book title…"
          ariaLabel="Search authors"
        />

        {royaltyQ.isLoading ? (
          <ListSkeleton rows={4} />
        ) : royaltyQ.isError ? null : !filteredAuthors.length ? (
          <EmptyState title="No matching authors" />
        ) : (
          <div className="space-y-2.5">
            {filteredAuthors.map((author) => (
              <AuthorRoyaltyCard key={author.authorId} author={author} />
            ))}
          </div>
        )}
      </div>
    </PullToRefresh>
  );
}
