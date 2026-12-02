import { describe, expect, it, vi } from 'vitest';

import { restoreSession } from '@/hooks/useTimerPersistence';
import { timerReducer } from '@/hooks/useTimer';
import { secondsUntil } from '@/lib/date-utils';

// Hoisted above the imports by vitest.
vi.mock('@/store/useSettingsStore', () => ({
  useSettingsStore: { getState: () => ({ pomodoro: 25, shortBreak: 5, longBreak: 15 }) },
}));

const T0 = 1_700_000_000_000;
const idle = {
  timeLeft: 25 * 60,
  timerState: 'idle' as const,
  mode: 'pomodoro' as const,
  selectedCategory: '',
  pomodorosCompleted: 0,
  endsAt: null,
};

const start = (now = T0) =>
  timerReducer(idle, { type: 'START', payload: { categoryId: 'cat', now } });
const tick = (s: ReturnType<typeof start>, now: number) =>
  timerReducer(s, { type: 'TICK', payload: { now } });

describe('secondsUntil', () => {
  it('rounds up and never goes below zero', () => {
    expect(secondsUntil(T0 + 1500, T0)).toBe(2);
    expect(secondsUntil(T0 + 1000, T0)).toBe(1);
    expect(secondsUntil(T0, T0)).toBe(0);
    expect(secondsUntil(T0, T0 + 5000)).toBe(0);
  });
});

describe('timerReducer', () => {
  it('START sets an end timestamp', () => {
    const s = start();
    expect(s.timerState).toBe('running');
    expect(s.timeLeft).toBe(1500);
    expect(s.endsAt).toBe(T0 + 1500 * 1000);
  });

  it('TICK derives time from the clock, not from how many ticks ran', () => {
    // Simulates a throttled/frozen background tab: one tick after 10 minutes.
    const s = tick(start(), T0 + 10 * 60 * 1000);
    expect(s.timeLeft).toBe(15 * 60);
  });

  it('TICK reaches zero even if the tab was asleep past the end', () => {
    expect(tick(start(), T0 + 60 * 60 * 1000).timeLeft).toBe(0);
  });

  it('TICK returns the same state when the second has not changed', () => {
    const s = tick(start(), T0 + 1200);
    expect(tick(s, T0 + 1400)).toBe(s);
  });

  it('PAUSE freezes remaining time and RESUME continues from it', () => {
    const paused = timerReducer(start(), { type: 'PAUSE', payload: { now: T0 + 60_000 } });
    expect(paused.timerState).toBe('paused');
    expect(paused.timeLeft).toBe(1440);
    expect(paused.endsAt).toBeNull();

    // A tick while paused (or a long break away) changes nothing.
    expect(tick(paused, T0 + 10 * 60_000)).toBe(paused);

    const resumed = timerReducer(paused, { type: 'RESUME', payload: { now: T0 + 5 * 60_000 } });
    expect(resumed.endsAt).toBe(T0 + 5 * 60_000 + 1440 * 1000);
    expect(tick(resumed, T0 + 6 * 60_000).timeLeft).toBe(1380);
  });

  it('COMPLETE moves to a short break', () => {
    const s = timerReducer(tick(start(), T0 + 1500 * 1000), { type: 'COMPLETE' });
    expect(s.mode).toBe('shortBreak');
    expect(s.timerState).toBe('idle');
    expect(s.pomodorosCompleted).toBe(1);
    expect(s.endsAt).toBeNull();
  });
});

describe('restoreSession', () => {
  it('accounts for time passed while the page was closed', () => {
    const saved = { ...start(), timeLeft: 1490 };
    const r = restoreSession(saved, T0 + 5 * 60_000);
    expect(r.timerState).toBe('running');
    expect(r.timeLeft).toBe(1200);
    expect(r.endsAt).toBe(saved.endsAt);
  });

  it('restores an expired running session at zero so it completes', () => {
    expect(restoreSession(start(), T0 + 2 * 60 * 60_000).timeLeft).toBe(0);
  });

  it('keeps a paused session as is', () => {
    const paused = timerReducer(start(), { type: 'PAUSE', payload: { now: T0 + 60_000 } });
    const r = restoreSession(paused, T0 + 60 * 60_000);
    expect(r.timeLeft).toBe(1440);
    expect(r.endsAt).toBeNull();
  });

  it('migrates a legacy session saved with startedAt', () => {
    const legacy = { ...idle, timerState: 'running' as const, timeLeft: 600, startedAt: null };
    const r = restoreSession(legacy, T0);
    expect(r).not.toHaveProperty('startedAt');
    expect(r.endsAt).toBe(T0 + 600_000);
    expect(r.timeLeft).toBe(600);
  });
});
