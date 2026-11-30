import { Inbox } from 'lucide-react';
import type { ReactNode } from 'react';
import { Card } from './Card';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({
  title = 'No records found',
  description = 'Try selecting a different date range or clearing your search filter.',
  icon,
  action,
}: EmptyStateProps) {
  return (
    <Card className="flex flex-col items-center justify-center py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
        {icon ?? <Inbox className="h-6 w-6" />}
      </div>
      <h3 className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</h3>
      <p className="mt-1 max-w-xs text-xs text-slate-500 dark:text-slate-400">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </Card>
  );
}
