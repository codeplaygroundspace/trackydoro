import type { Category, CategoryData } from '@/types';

/*
 * Day keys are YYYY-MM-DD in the user's own time zone. They used to come from
 * toISOString(), which is UTC: an evening pomodoro west of UTC (or a late one
 * east of it) landed on the wrong day, which breaks "today" and streaks.
 */

const pad = (n: number) => n.toString().padStart(2, '0');

/** The local calendar day of a date, as YYYY-MM-DD. */
export function localDayKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** A day key as a local Date at noon, so adding days never trips over a DST change. */
export function dayKeyToDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function addDays(key: string, days: number): string {
  const date = dayKeyToDate(key);
  date.setDate(date.getDate() + days);
  return localDayKey(date);
}

/** Monday of the week the day falls in. */
export function weekStart(key: string): string {
  const day = dayKeyToDate(key).getDay(); // 0 = Sunday
  return addDays(key, day === 0 ? -6 : 1 - day);
}

export interface DayTotals {
  minutes: number;
  pomodoros: number;
}

export function totalsForDay(categoryData: CategoryData[], key: string): DayTotals {
  let minutes = 0;
  let pomodoros = 0;
  for (const category of categoryData) {
    for (const day of category.days) {
      if (day.date === key) {
        minutes += day.minutes;
        pomodoros += day.pomodoros;
      }
    }
  }
  return { minutes, pomodoros };
}

export function minutesForCategoryOnDay(
  categoryData: CategoryData[],
  categoryId: string,
  key: string,
): number {
  const days = categoryData.find((c) => c.categoryId === categoryId)?.days ?? [];
  return days.filter((d) => d.date === key).reduce((sum, d) => sum + d.minutes, 0);
}

/**
 * Days in a row with at least one pomodoro, ending today. A day with nothing
 * yet doesn't break the streak until it's over, so the count starts from
 * yesterday when today is still empty.
 */
export function currentStreak(categoryData: CategoryData[], today: string = localDayKey()): number {
  const active = new Set<string>();
  for (const category of categoryData) {
    for (const day of category.days) {
      if (day.pomodoros > 0) active.add(day.date);
    }
  }

  let key = active.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (active.has(key)) {
    streak++;
    key = addDays(key, -1);
  }
  return streak;
}

export interface WeekSummary {
  /** Monday of the week. */
  start: string;
  minutes: number;
  pomodoros: number;
  activeDays: number;
  top: { categoryId: string; name: string; minutes: number; share: number } | null;
  best: { date: string; minutes: number } | null;
}

/** Totals for the Monday to Sunday week that starts on `start`. */
export function summarizeWeek(
  categoryData: CategoryData[],
  categories: Category[],
  start: string,
): WeekSummary {
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const inWeek = new Set(days);

  const byDay = new Map<string, number>();
  const byCategory = new Map<string, number>();
  let minutes = 0;
  let pomodoros = 0;

  for (const category of categoryData) {
    for (const day of category.days) {
      if (!inWeek.has(day.date)) continue;
      minutes += day.minutes;
      pomodoros += day.pomodoros;
      byDay.set(day.date, (byDay.get(day.date) ?? 0) + day.minutes);
      byCategory.set(category.categoryId, (byCategory.get(category.categoryId) ?? 0) + day.minutes);
    }
  }

  let top: WeekSummary['top'] = null;
  for (const [categoryId, catMinutes] of byCategory) {
    const name = categories.find((c) => c.id === categoryId)?.name;
    if (!name || catMinutes <= 0) continue;
    if (!top || catMinutes > top.minutes) {
      top = { categoryId, name, minutes: catMinutes, share: catMinutes / minutes };
    }
  }

  let best: WeekSummary['best'] = null;
  for (const date of days) {
    const dayMinutes = byDay.get(date) ?? 0;
    if (dayMinutes > 0 && (!best || dayMinutes > best.minutes))
      best = { date, minutes: dayMinutes };
  }

  const activeDays = days.filter((d) => (byDay.get(d) ?? 0) > 0).length;

  return { start, minutes, pomodoros, activeDays, top, best };
}

/** "11h 20m", "45m", "0m". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/** "Tuesday". */
export function weekdayName(key: string): string {
  return dayKeyToDate(key).toLocaleDateString('en-US', { weekday: 'long' });
}

/** The seven day keys of the week that starts on `start`. */
export function weekDays(start: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

/**
 * How many days of the week have started by `today`: 7 for a past week, 0 for
 * a future one. Used so a week in progress is judged on the days it has had.
 */
export function daysElapsed(start: string, today: string): number {
  if (today < start) return 0;
  const end = addDays(start, 6);
  if (today > end) return 7;
  return weekDays(start).indexOf(today) + 1;
}

/** Minutes for each day of the week, split by project. */
export function weekByDay(
  categoryData: CategoryData[],
  start: string,
): { date: string; total: number; byCategory: Record<string, number> }[] {
  return weekDays(start).map((date) => {
    const byCategory: Record<string, number> = {};
    let total = 0;
    for (const category of categoryData) {
      const minutes = category.days
        .filter((d) => d.date === date)
        .reduce((sum, d) => sum + d.minutes, 0);
      if (minutes > 0) {
        byCategory[category.categoryId] = minutes;
        total += minutes;
      }
    }
    return { date, total, byCategory };
  });
}

export interface ProjectWeek {
  minutes: number;
  /** Days the project's daily target was met. */
  goalDays: number;
  /** Days the goal could have been met so far: 7, or fewer in the current week. */
  possibleDays: number;
}

export function projectWeek(
  categoryData: CategoryData[],
  category: Category,
  start: string,
  today: string,
): ProjectWeek {
  const possibleDays = daysElapsed(start, today);
  let minutes = 0;
  let goalDays = 0;
  for (const date of weekDays(start)) {
    const dayMinutes = minutesForCategoryOnDay(categoryData, category.id, date);
    minutes += dayMinutes;
    if (category.target > 0 && dayMinutes >= category.target) goalDays++;
  }
  return { minutes, goalDays, possibleDays };
}

export interface WeekComparison {
  minutes: number;
  previousMinutes: number;
  /** Fractional change, e.g. 0.4 for +40%. Null when last week had nothing to compare. */
  change: number | null;
}

/**
 * This week against the one before, over the same days: a week in progress
 * is compared with the same Monday-to-weekday span of the previous week, so
 * every Monday doesn't look like a collapse.
 */
export function compareWeeks(
  categoryData: CategoryData[],
  start: string,
  today: string,
): WeekComparison {
  const span = daysElapsed(start, today);
  const previousStart = addDays(start, -7);
  let minutes = 0;
  let previousMinutes = 0;
  for (let i = 0; i < span; i++) {
    minutes += totalsForDay(categoryData, addDays(start, i)).minutes;
    previousMinutes += totalsForDay(categoryData, addDays(previousStart, i)).minutes;
  }
  const change = previousMinutes > 0 ? (minutes - previousMinutes) / previousMinutes : null;
  return { minutes, previousMinutes, change };
}

export interface HeatmapCell {
  date: string;
  minutes: number;
  pomodoros: number;
  /** 0 to 1: the day's minutes against the sum of every project's daily target. */
  level: number;
  future: boolean;
}

/**
 * Columns of weeks (Monday first) ending with the week of `today`, for a
 * GitHub-style calendar of every project together. A day is full colour when
 * its focus adds up to all the projects' daily targets.
 */
export function heatmap(
  categoryData: CategoryData[],
  categories: Category[],
  today: string,
  weeks: number,
): HeatmapCell[][] {
  const fullDay = Math.max(
    categories.reduce((sum, c) => sum + c.target, 0),
    1,
  );
  const first = addDays(weekStart(today), -7 * (weeks - 1));
  return Array.from({ length: weeks }, (_, w) =>
    weekDays(addDays(first, w * 7)).map((date) => {
      const { minutes, pomodoros } = totalsForDay(categoryData, date);
      return {
        date,
        minutes,
        pomodoros,
        level: Math.min(minutes / fullDay, 1),
        future: date > today,
      };
    }),
  );
}

/** The first day with any focus, or null when there's none. */
export function firstActiveDay(categoryData: CategoryData[]): string | null {
  let first: string | null = null;
  for (const category of categoryData) {
    for (const day of category.days) {
      if (day.minutes > 0 && (!first || day.date < first)) first = day.date;
    }
  }
  return first;
}

/** "Dec 1". */
export function shortDate(key: string): string {
  return dayKeyToDate(key).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** "Tue". */
export function shortWeekday(key: string): string {
  return dayKeyToDate(key).toLocaleDateString('en-US', { weekday: 'short' });
}
