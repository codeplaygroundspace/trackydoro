import { Target } from 'lucide-react';

import { formatDuration } from '@/lib/stats';

import { EmptyState, Panel } from './Panel';

export interface ProjectWeekRow {
  id: string;
  name: string;
  color: string;
  minutes: number;
  goalDays: number;
  possibleDays: number;
}

interface ProjectsThisWeekProps {
  rows: ProjectWeekRow[];
}

/** Time per project for the week, and how many days each one hit its daily target. */
export function ProjectsThisWeek({ rows }: ProjectsThisWeekProps) {
  const max = Math.max(...rows.map((r) => r.minutes), 1);
  const hasData = rows.some((r) => r.minutes > 0);

  return (
    <Panel title="Time by project" note="Time this week, and days each daily target was met.">
      {!hasData ? (
        <EmptyState
          icon={Target}
          title="Nothing tracked this week"
          hint="Pick a project on the timer and finish a pomodoro."
        />
      ) : (
        <ul className="space-y-4">
          {rows.map((row) => (
            <li key={row.id}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2 font-medium text-foreground">
                  <span
                    aria-hidden="true"
                    className="size-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: row.color }}
                  />
                  <span className="truncate">{row.name}</span>
                </span>
                <span className="shrink-0 tabular-nums text-foreground">
                  {formatDuration(row.minutes)}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${(row.minutes / max) * 100}%`, backgroundColor: row.color }}
                />
              </div>
              {row.possibleDays > 0 && (
                <p className="mt-1 text-xs text-muted-foreground">
                  Target met {row.goalDays} of {row.possibleDays}{' '}
                  {row.possibleDays === 1 ? 'day' : 'days'}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
