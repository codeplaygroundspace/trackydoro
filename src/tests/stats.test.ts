import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  addDays,
  compareWeeks,
  currentStreak,
  daysElapsed,
  firstActiveDay,
  heatmap,
  localDayKey,
  projectWeek,
  summarizeWeek,
  totalsForDay,
  weekByDay,
  weekStart,
} from '@/lib/stats';
import type { Category, CategoryData } from '@/types';

const day = (date: string, minutes = 25, pomodoros = 1) => ({ date, minutes, pomodoros });

describe('day keys', () => {
  afterEach(() => vi.useRealTimers());

  it('uses the local calendar day, not UTC', () => {
    // 23:30 local time is still the same day, whatever UTC says.
    expect(localDayKey(new Date(2026, 2, 10, 23, 30))).toBe('2026-03-10');
    expect(localDayKey(new Date(2026, 2, 11, 0, 5))).toBe('2026-03-11');
  });

  it('adds days across months, years and DST changes', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    // DST starts in late March in Europe and mid March in the US.
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
    expect(addDays('2026-03-07', 2)).toBe('2026-03-09');
  });

  it('finds the Monday of the week', () => {
    expect(weekStart('2026-12-03')).toBe('2026-11-30'); // Thursday
    expect(weekStart('2026-11-30')).toBe('2026-11-30'); // Monday
    expect(weekStart('2026-12-06')).toBe('2026-11-30'); // Sunday
  });
});

describe('currentStreak', () => {
  const data: CategoryData[] = [
    { categoryId: 'a', days: [day('2026-12-01'), day('2026-12-02')] },
    { categoryId: 'b', days: [day('2026-11-30'), day('2026-12-03')] },
  ];

  it('counts consecutive days across projects', () => {
    expect(currentStreak(data, '2026-12-03')).toBe(4);
  });

  it('keeps the streak while today is still empty', () => {
    expect(currentStreak(data, '2026-12-04')).toBe(4);
  });

  it('resets after a missed day', () => {
    expect(currentStreak(data, '2026-12-05')).toBe(0);
  });

  it('ignores days with zero pomodoros', () => {
    const withEmpty: CategoryData[] = [{ categoryId: 'a', days: [day('2026-12-03', 0, 0)] }];
    expect(currentStreak(withEmpty, '2026-12-03')).toBe(0);
  });
});

describe('totalsForDay', () => {
  it('adds up every project', () => {
    const data: CategoryData[] = [
      { categoryId: 'a', days: [day('2026-12-03', 50, 2)] },
      { categoryId: 'b', days: [day('2026-12-03', 25, 1), day('2026-12-02')] },
    ];
    expect(totalsForDay(data, '2026-12-03')).toEqual({ minutes: 75, pomodoros: 3 });
  });
});

describe('summarizeWeek', () => {
  const categories: Category[] = [
    { id: 'a', name: 'Study', colorKey: 'blue', target: 90 },
    { id: 'b', name: 'Work', colorKey: 'purple', target: 120 },
  ];

  it('totals the week and picks the top project and best day', () => {
    const data: CategoryData[] = [
      { categoryId: 'a', days: [day('2026-11-30', 100, 4), day('2026-12-01', 50, 2)] },
      // 2026-12-07 is the next Monday and must not count.
      { categoryId: 'b', days: [day('2026-12-01', 75, 3), day('2026-12-07', 500, 20)] },
    ];
    const week = summarizeWeek(data, categories, '2026-11-30');
    expect(week.minutes).toBe(225);
    expect(week.pomodoros).toBe(9);
    expect(week.activeDays).toBe(2);
    expect(week.top).toMatchObject({ name: 'Study', minutes: 150 });
    expect(week.top?.share).toBeCloseTo(150 / 225);
    expect(week.best).toEqual({ date: '2026-12-01', minutes: 125 });
  });

  it('handles an empty week', () => {
    const week = summarizeWeek([], categories, '2026-11-30');
    expect(week).toMatchObject({ minutes: 0, top: null, best: null, activeDays: 0 });
  });
});

describe('week helpers', () => {
  const study: Category = { id: 'a', name: 'Study', colorKey: 'blue', target: 50 };
  const work: Category = { id: 'b', name: 'Work', colorKey: 'purple', target: 100 };

  it('counts the days a week has had so far', () => {
    expect(daysElapsed('2026-11-30', '2026-11-30')).toBe(1);
    expect(daysElapsed('2026-11-30', '2026-12-03')).toBe(4);
    expect(daysElapsed('2026-11-23', '2026-12-03')).toBe(7);
    expect(daysElapsed('2026-12-07', '2026-12-03')).toBe(0);
  });

  it('splits each day by project', () => {
    const data: CategoryData[] = [
      { categoryId: 'a', days: [day('2026-12-01', 50, 2)] },
      { categoryId: 'b', days: [day('2026-12-01', 25, 1)] },
    ];
    const week = weekByDay(data, '2026-11-30');
    expect(week).toHaveLength(7);
    expect(week[1]).toEqual({ date: '2026-12-01', total: 75, byCategory: { a: 50, b: 25 } });
    expect(week[0].total).toBe(0);
  });

  it('counts goal days only out of the days so far', () => {
    const data: CategoryData[] = [
      { categoryId: 'a', days: [day('2026-11-30', 50, 2), day('2026-12-01', 25, 1)] },
    ];
    expect(projectWeek(data, study, '2026-11-30', '2026-12-03')).toEqual({
      minutes: 75,
      goalDays: 1,
      possibleDays: 4,
    });
  });

  it('compares a week in progress with the same days of last week', () => {
    const data: CategoryData[] = [
      {
        categoryId: 'a',
        // Last week: Monday 50, Friday 500 (after Thursday, so not compared).
        days: [day('2026-11-23', 50), day('2026-11-27', 500), day('2026-11-30', 75)],
      },
    ];
    expect(compareWeeks(data, '2026-11-30', '2026-12-03')).toEqual({
      minutes: 75,
      previousMinutes: 50,
      change: 0.5,
    });
  });

  it('has no change when last week was empty', () => {
    const data: CategoryData[] = [{ categoryId: 'a', days: [day('2026-11-30', 75)] }];
    expect(compareWeeks(data, '2026-11-30', '2026-12-03').change).toBeNull();
  });

  it('builds weeks of days scaled to all daily targets', () => {
    const data: CategoryData[] = [{ categoryId: 'a', days: [day('2026-12-01', 75, 3)] }];
    const grid = heatmap(data, [study, work], '2026-12-03', 2);
    expect(grid).toHaveLength(2);
    expect(grid[0][0].date).toBe('2026-11-23');
    expect(grid[1][1]).toMatchObject({ date: '2026-12-01', minutes: 75, level: 0.5 });
    expect(grid[1][3].future).toBe(false);
    expect(grid[1][4].future).toBe(true);
  });

  it('finds the first day with focus', () => {
    expect(firstActiveDay([])).toBeNull();
    expect(
      firstActiveDay([
        { categoryId: 'a', days: [day('2026-12-01'), day('2026-11-02', 0, 0)] },
        { categoryId: 'b', days: [day('2026-11-15')] },
      ]),
    ).toBe('2026-11-15');
  });
});
