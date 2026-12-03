'use client';

import { useEffect, useRef, useState } from 'react';

import type { HeatmapCell } from '@/lib/stats';
import { formatDuration, shortDate, weekdayName } from '@/lib/stats';

import { Panel } from './Panel';

interface FocusCalendarProps {
  weeks: HeatmapCell[][];
  today: string;
  /** Monday of the week the rest of the page is showing. */
  selectedWeek: string;
  /** Called with the Monday of a tapped day's week. */
  onSelectWeek: (start: string) => void;
}

const ROW_LABELS = ['Mon', '', 'Wed', '', 'Fri', '', ''];

function describe(cell: HeatmapCell): string {
  const when = `${weekdayName(cell.date)}, ${shortDate(cell.date)}`;
  if (cell.minutes === 0) return `${when}: no focus`;
  const count = `${cell.pomodoros} ${cell.pomodoros === 1 ? 'pomodoro' : 'pomodoros'}`;
  return `${when}: ${formatDuration(cell.minutes)}, ${count}`;
}

/**
 * Every project together, a square a day, as far back as fits. Tapping a day
 * shows its numbers underneath (hover tooltips don't exist on a phone) and
 * moves the page to that week.
 */
export function FocusCalendar({ weeks, today, selectedWeek, onSelectWeek }: FocusCalendarProps) {
  const [pickedDate, setPicked] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  // Start scrolled to the newest weeks when they don't all fit (on a phone).
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, []);
  const todayCell = weeks.flat().find((c) => c.date === today) ?? null;
  // Look the day up each render, so its numbers stay current after a new pomodoro.
  const picked = weeks.flat().find((c) => c.date === pickedDate) ?? null;
  const shown = picked ?? todayCell;

  return (
    <Panel title="Calendar" note="All projects. A full square means every daily target was met.">
      <div ref={scroller} className="flex gap-1 overflow-x-auto p-1">
        <div aria-hidden="true" className="grid shrink-0 grid-rows-7 gap-1 pr-1">
          {ROW_LABELS.map((label, i) => (
            <span key={i} className="h-3.5 text-[9px] leading-3.5 text-muted-foreground">
              {label}
            </span>
          ))}
        </div>
        {weeks.map((week) => {
          const isSelected = week[0].date === selectedWeek;
          return (
            <div
              key={week[0].date}
              className={`grid shrink-0 grid-rows-7 gap-1 rounded-sm ${
                isSelected ? 'outline outline-1 outline-offset-1 outline-foreground/30' : ''
              }`}
            >
              {week.map((cell) =>
                cell.future ? (
                  <span key={cell.date} className="size-3.5" />
                ) : (
                  <button
                    key={cell.date}
                    type="button"
                    aria-label={describe(cell)}
                    aria-pressed={picked?.date === cell.date}
                    onClick={() => {
                      setPicked(cell.date);
                      onSelectWeek(week[0].date);
                    }}
                    className={`size-3.5 rounded-[3px] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      cell.date === today ? 'ring-1 ring-foreground/60' : ''
                    }`}
                    style={{
                      backgroundColor:
                        cell.minutes === 0
                          ? 'var(--muted)'
                          : `color-mix(in oklch, var(--chart-accent-color) ${Math.round(
                              (0.25 + cell.level * 0.75) * 100,
                            )}%, transparent)`,
                    }}
                  />
                ),
              )}
            </div>
          );
        })}
      </div>
      <p className="mt-3 text-xs text-muted-foreground" aria-live="polite">
        {shown ? describe(shown) : 'Tap a day to see it.'}
      </p>
    </Panel>
  );
}
