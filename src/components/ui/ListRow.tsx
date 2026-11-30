import type { ReactNode } from 'react';

interface ListRowProps {
  title: string;
  subtitle?: string;
  leading?: ReactNode;
  rightTop?: ReactNode;
  rightBottom?: ReactNode;
  badge?: ReactNode;
  onClick?: () => void;
  className?: string;
}

export function ListRow({
  title,
  subtitle,
  leading,
  rightTop,
  rightBottom,
  badge,
  onClick,
  className = '',
}: ListRowProps) {
  const Wrapper = onClick ? 'button' : 'div';
  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`flex min-h-[56px] w-full items-center justify-between gap-3 px-4 py-3 text-left ${
        onClick ? 'tap-press hover:bg-slate-50 dark:hover:bg-slate-800/60' : ''
      } ${className}`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {leading && <div className="shrink-0">{leading}</div>}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {title}
            </p>
            {badge}
          </div>
          {subtitle && (
            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {(rightTop !== undefined || rightBottom !== undefined) && (
        <div className="shrink-0 text-right">
          {rightTop && (
            <div className="text-sm font-semibold text-slate-900 tabular-nums dark:text-slate-100">
              {rightTop}
            </div>
          )}
          {rightBottom && (
            <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
              {rightBottom}
            </div>
          )}
        </div>
      )}
    </Wrapper>
  );
}
