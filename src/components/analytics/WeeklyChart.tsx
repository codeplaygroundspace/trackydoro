'use client';

import { BarChart3 } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { formatDuration, shortWeekday, weekdayName } from '@/lib/stats';

import { EmptyState, Panel } from './Panel';

export interface DayBar {
  date: string;
  total: number;
  byCategory: Record<string, number>;
}

interface ChartProject {
  id: string;
  name: string;
  color: string;
}

interface WeeklyChartProps {
  days: DayBar[];
  projects: ChartProject[];
  /** Days after today, drawn without data so the week keeps its shape. */
  today: string;
}

export function WeeklyChart({ days, projects, today }: WeeklyChartProps) {
  const hasData = days.some((d) => d.total > 0);
  const rows = days.map((d) => ({
    date: d.date,
    label: shortWeekday(d.date),
    isToday: d.date === today,
    total: d.total,
    ...d.byCategory,
  }));
  // Only stack the projects that appear this week, in the user's order.
  const shown = projects.filter((p) => days.some((d) => d.byCategory[p.id]));

  return (
    <Panel title="Focus by day" note="Each bar is split by project.">
      <div className="h-64">
        {!hasData ? (
          <EmptyState
            icon={BarChart3}
            title="No focus this week"
            hint="Finished pomodoros show up here, one bar a day."
          />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} margin={{ top: 8, right: 8, left: -8, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="opacity-30" />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                className="text-xs text-muted-foreground"
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                width={48}
                className="text-xs text-muted-foreground"
                tickFormatter={(v: number) => formatDuration(v)}
              />
              <Tooltip
                cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload as (typeof rows)[number];
                  return (
                    <div className="chart-tooltip">
                      <p className="chart-tooltip-title">{weekdayName(row.date)}</p>
                      <p className="chart-tooltip-value">{formatDuration(row.total)}</p>
                      {shown.map((p) => {
                        const minutes = (row as Record<string, unknown>)[p.id];
                        if (typeof minutes !== 'number') return null;
                        return (
                          <p
                            key={p.id}
                            className="mt-1 flex items-center gap-2 text-xs text-muted-foreground"
                          >
                            <span
                              className="size-2 rounded-sm"
                              style={{ backgroundColor: p.color }}
                            />
                            {p.name}: {formatDuration(minutes)}
                          </p>
                        );
                      })}
                    </div>
                  );
                }}
              />
              {shown.map((p, i) => (
                <Bar
                  key={p.id}
                  dataKey={p.id}
                  name={p.name}
                  stackId="day"
                  fill={p.color}
                  maxBarSize={40}
                  radius={i === shown.length - 1 ? [4, 4, 0, 0] : 0}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Panel>
  );
}
