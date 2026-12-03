'use client';

import { formatMinutes, getDateDisplay } from '@/lib/date-utils';
import { dayKeyToDate } from '@/lib/stats';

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
  // A YYYY-MM-DD string parses as UTC midnight, the day before west of UTC.
  const dayNumber = dayKeyToDate(date).getDate();
  const label = `${getDateDisplay(date)}: ${
    pomodoros > 0
      ? `${formatMinutes(minutes)}, ${pomodoros} ${pomodoros === 1 ? 'pomodoro' : 'pomodoros'}`
      : 'no focus'
  }`;

  return (
    <div className="flex flex-col items-center">
      <div
        className={`text-[9px] mb-1 ${isToday ? 'text-primary font-bold' : 'text-muted-foreground'}`}
      >
        {dayNumber}
      </div>

      <div
        role="img"
        aria-label={isFuture ? getDateDisplay(date) : label}
        title={isFuture ? undefined : label}
        className={`w-8 h-8 rounded-lg relative flex items-center justify-center text-xs font-bold ${
          isFuture ? 'opacity-40' : ''
        }`}
        style={{
          backgroundColor: color,
          ...(isToday ? { boxShadow: '0 0 0 2px var(--primary)' } : {}),
        }}
      >
        {pomodoros > 0 && pomodoros}
      </div>
    </div>
  );
}
