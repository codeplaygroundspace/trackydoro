'use client';

import { Clock } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { EmptyState, Panel } from './Panel';

export interface HourlyData {
  hour: number;
  count: number;
}

interface PeakProductivityTimesProps {
  data: HourlyData[];
}

const hourLabel = (h: number) =>
  h === 0 ? '12 AM' : h < 12 ? `${h} AM` : h === 12 ? '12 PM' : `${h - 12} PM`;

export function PeakProductivityTimes({ data }: PeakProductivityTimesProps) {
  const hasData = data.some((d) => d.count > 0);
  const peak = hasData ? data.reduce((a, b) => (b.count > a.count ? b : a)) : null;

  return (
    <Panel
      title="When you focus"
      note={
        peak
          ? `All time. You start the most pomodoros around ${hourLabel(peak.hour)}.`
          : 'All time, by the hour each pomodoro started.'
      }
    >
      <div className="h-56">
        {!hasData ? (
          <EmptyState
            icon={Clock}
            title="No sessions logged yet"
            hint="After a few pomodoros you'll see which hours you focus best."
          />
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} className="opacity-30" />
              <XAxis
                dataKey="hour"
                axisLine={false}
                tickLine={false}
                interval={2}
                tickFormatter={(h: number) => hourLabel(h).replace(' ', '').toLowerCase()}
                className="text-[10px] text-muted-foreground"
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                allowDecimals={false}
                className="text-xs text-muted-foreground"
              />
              <Tooltip
                cursor={{ fill: 'var(--muted)', opacity: 0.4 }}
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const row = payload[0].payload as HourlyData;
                  return (
                    <div className="chart-tooltip">
                      <p className="chart-tooltip-title">{hourLabel(row.hour)}</p>
                      <p className="chart-tooltip-value">
                        {row.count} {row.count === 1 ? 'pomodoro' : 'pomodoros'}
                      </p>
                    </div>
                  );
                }}
              />
              <Bar dataKey="count" className="chart-bar" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </Panel>
  );
}
