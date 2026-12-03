import type { LucideIcon } from 'lucide-react';

import { panelClass } from './Panel';

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  /** A line under the title, such as a comparison with last week. */
  detail?: string;
  /** Colours the detail: up is good news, down is a drop. */
  trend?: 'up' | 'down';
}

export function StatCard({ title, value, icon: Icon, detail, trend }: StatCardProps) {
  const detailColor =
    trend === 'up'
      ? 'text-emerald-600 dark:text-emerald-400'
      : trend === 'down'
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-muted-foreground';

  return (
    <div className={panelClass}>
      <Icon aria-hidden="true" className="size-4 text-muted-foreground mb-3" />
      <p className="text-2xl font-bold text-foreground tabular-nums">{value}</p>
      <p className="text-sm font-medium text-muted-foreground">{title}</p>
      {detail && <p className={`text-xs mt-1 ${detailColor}`}>{detail}</p>}
    </div>
  );
}
