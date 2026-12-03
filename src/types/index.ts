export type TimerState = 'idle' | 'running' | 'paused';

export type TimerMode = 'pomodoro' | 'shortBreak' | 'longBreak';

import type { CategoryColorKey } from '@/lib/theme-colors';

export type Category = {
  id: string;
  name: string;
  colorKey: CategoryColorKey;
  target: number;
};

export type PomodoroLog = {
  id: string;
  /** Local day, YYYY-MM-DD. */
  date: string;
  categoryId: string;
  /** ISO timestamp of when it ended. */
  completedAt: string;
  minutes: number;
};

export type DayData = {
  date: string;
  minutes: number;
  pomodoros: number;
};

export type CategoryData = {
  categoryId: string;
  days: DayData[];
};
