'use client';

import { formatMinutes, getDateDisplay } from '@/lib/date-utils';

interface CategorySquareProps {
  date: string;
  minutes: number;
  pomodoros: number;
  color: string;
  isToday: boolean;
  /** Days after today: shown faded, with nothing to report. */
  isFuture?: boolean;
}

export function CategorySquare({
  date,
  minutes,
  pomodoros,
  color,
  isToday,
  isFuture = false,
}: CategorySquareProps) {
  const label = `${getDateDisplay(date)}: ${
    pomodoros > 0
      ? `${formatMinutes(minutes)}, ${pomodoros} ${pomodoros === 1 ? 'pomodoro' : 'pomodoros'}`
      : 'no focus'
  }`;

  return (
    <div className="flex justify-center">
      <div
        role="img"
        aria-label={`${isToday ? 'Today, ' : ''}${isFuture ? getDateDisplay(date) : label}`}
        title={isFuture ? undefined : label}
        className={`aspect-square w-full max-w-10 rounded-md relative flex items-center justify-center text-xs font-bold ${
          isFuture ? 'opacity-40' : ''
        }`}
        style={{
          backgroundColor: color,
          // A gap between the square and the ring keeps it visible on any colour.
          ...(isToday ? { boxShadow: '0 0 0 2px var(--card), 0 0 0 4px var(--primary)' } : {}),
        }}
      >
        {pomodoros > 0 && pomodoros}
      </div>
    </div>
  );
}
