'use client';

import { secondsUntil } from '@/lib/date-utils';
import { TimerMode, TimerState } from '@/types';

// This schema must be compatible with TimerStateShape in useTimer.ts
export interface TimerSession {
  timeLeft: number;
  timerState: TimerState;
  mode: TimerMode;
  selectedCategory: string;
  pomodorosCompleted: number;
  endsAt: number | null;
}

// Older saved sessions stored startedAt instead of endsAt.
type StoredSession = Partial<TimerSession> & { startedAt?: number | null };

export function restoreSession(saved: StoredSession, now: number): Partial<TimerSession> {
  const { startedAt: _legacy, ...session } = saved;

  if (session.timerState === 'running') {
    if (typeof session.endsAt === 'number') {
      // Time kept passing while the page was closed, discarded or frozen.
      session.timeLeft = secondsUntil(session.endsAt, now);
    } else {
      // Legacy session without an end time: continue from the last saved value.
      session.endsAt = now + (session.timeLeft ?? 0) * 1000;
    }
  } else {
    session.endsAt = null;
  }

  return session;
}

export function useTimerPersistence() {
  const saveSession = (session: TimerSession) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('timerSession', JSON.stringify(session));
    }
  };

  const loadSession = (): Partial<TimerSession> | null => {
    if (typeof window === 'undefined') return null;

    try {
      const saved = localStorage.getItem('timerSession');
      if (!saved) return null;
      return restoreSession(JSON.parse(saved) as StoredSession, Date.now());
    } catch (error) {
      console.error('Error loading timer session:', error);
      clearSession(); // Clear corrupted data
      return null;
    }
  };

  const clearSession = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('timerSession');
    }
  };

  return { saveSession, loadSession, clearSession };
}
