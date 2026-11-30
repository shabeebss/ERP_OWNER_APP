import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  to?: string;
  actionLabel?: string;
  right?: ReactNode;
}

export function SectionHeader({
  title,
  subtitle,
  to,
  actionLabel = 'View all',
  right,
}: SectionHeaderProps) {
  return (
    <div className="flex items-end justify-between gap-2 px-0.5">
      <div className="min-w-0">
        <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
        )}
      </div>
      {right ? (
        right
      ) : to ? (
        <Link
          to={to}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-0.5 text-xs font-semibold text-olive-700 hover:text-olive-800 dark:text-olive-400"
        >
          {actionLabel}
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      ) : null}
    </div>
  );
}
