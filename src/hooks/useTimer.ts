'use client';

import { useEffect, useReducer } from 'react';

import { secondsUntil } from '@/lib/date-utils';
import { useSettingsStore } from '@/store/useSettingsStore';
import { TimerMode, TimerState } from '@/types';

import { useTimerPersistence } from './useTimerPersistence';

// 1. Define State and Action Types
interface TimerStateShape {
  timeLeft: number;
  timerState: TimerState;
  mode: TimerMode;
  selectedCategory: string;
  pomodorosCompleted: number;
  // Wall-clock timestamp (ms) when the running timer reaches zero. Null unless running.
  // timeLeft is always derived from this, so throttled or frozen background tabs
  // (Dia, Arc, Chrome) catch up instead of drifting or stopping.
  endsAt: number | null;
}

export type TimerAction =
  | { type: 'START'; payload: { categoryId: string; now: number } }
  | { type: 'PAUSE'; payload: { now: number } }
  | { type: 'RESUME'; payload: { now: number } }
  | { type: 'RESET' }
  | { type: 'TICK'; payload: { now: number } }
  | { type: 'COMPLETE' }
  | { type: 'SWITCH_MODE'; payload: { mode: TimerMode } }
  | { type: 'INITIALIZE'; payload: Partial<TimerStateShape> };

interface UseTimerProps {
  onPomodoroComplete: (categoryId: string) => void;
  onTimerComplete?: (finishedMode: TimerMode) => void;
}

// 2. Initial State Logic
const getInitialTime = (mode: TimerMode): number => {
  const { pomodoro, shortBreak, longBreak } = useSettingsStore.getState();
  switch (mode) {
    case 'pomodoro':
      return pomodoro * 60;
    case 'shortBreak':
      return shortBreak * 60;
    case 'longBreak':
      return longBreak * 60;
  }
};

const initialState: TimerStateShape = {
  timeLeft: getInitialTime('pomodoro'),
  timerState: 'idle',
  mode: 'pomodoro',
  selectedCategory: '',
  pomodorosCompleted: 0,
  endsAt: null,
};

// 3. Reducer Function
export const timerReducer = (state: TimerStateShape, action: TimerAction): TimerStateShape => {
  switch (action.type) {
    case 'START': {
      const timeLeft = getInitialTime(state.mode);
      return {
        ...state,
        timerState: 'running',
        selectedCategory: action.payload.categoryId,
        timeLeft,
        endsAt: action.payload.now + timeLeft * 1000,
      };
    }
    case 'PAUSE':
      if (state.timerState !== 'running') return state;
      return {
        ...state,
        timerState: 'paused',
        timeLeft: state.endsAt ? secondsUntil(state.endsAt, action.payload.now) : state.timeLeft,
        endsAt: null,
      };
    case 'RESUME':
      if (state.timerState !== 'paused') return state;
      return {
        ...state,
        timerState: 'running',
        endsAt: action.payload.now + state.timeLeft * 1000,
      };
    case 'RESET':
      return {
        ...initialState, // Reset to the very beginning
        timeLeft: getInitialTime('pomodoro'),
      };
    case 'TICK': {
      if (state.timerState !== 'running' || state.endsAt === null) return state;
      const timeLeft = secondsUntil(state.endsAt, action.payload.now);
      // Same object when nothing changed, so React skips the re-render.
      if (timeLeft === state.timeLeft) return state;
      return { ...state, timeLeft };
    }
    case 'COMPLETE': {
      const isPomodoro = state.mode === 'pomodoro';
      const newPomodorosCompleted = isPomodoro
        ? state.pomodorosCompleted + 1
        : state.pomodorosCompleted;
      const nextMode = isPomodoro
        ? newPomodorosCompleted % 4 === 0
          ? 'longBreak'
          : 'shortBreak'
        : 'pomodoro';

      return {
        ...state,
        timerState: 'idle',
        mode: nextMode,
        timeLeft: getInitialTime(nextMode),
        pomodorosCompleted: newPomodorosCompleted,
        endsAt: null,
      };
    }
    case 'SWITCH_MODE':
      if (state.timerState !== 'idle') return state;
      return {
        ...state,
        mode: action.payload.mode,
        timeLeft: getInitialTime(action.payload.mode),
      };
    case 'INITIALIZE':
      return {
        ...state,
        ...action.payload,
      };
    default:
      return state;
  }
};

// 4. The Hook itself
export function useTimer({ onPomodoroComplete, onTimerComplete }: UseTimerProps) {
  const [state, dispatch] = useReducer(timerReducer, initialState);
  const { saveSession, loadSession, clearSession } = useTimerPersistence();
  // Becomes true once the saved session has been loaded into state. Until then
  // nothing is saved, so the default idle state can never overwrite (or clear)
  // a saved running timer. That used to happen on refresh: the page briefly
  // swaps the timer for a loading skeleton, and the first mount wiped the
  // session before the remount could restore it.
  const [hydrated, markHydrated] = useReducer(() => true, false);

  // Load session on mount
  useEffect(() => {
    const savedSession = loadSession();
    if (savedSession) {
      dispatch({ type: 'INITIALIZE', payload: savedSession });
    }
    markHydrated();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run only once

  // Main timer loop. The interval only decides how often we re-read the clock;
  // the remaining time always comes from endsAt, so a throttled interval cannot
  // make the timer fall behind.
  useEffect(() => {
    if (state.timerState !== 'running') return;

    const tick = () => dispatch({ type: 'TICK', payload: { now: Date.now() } });
    const interval = setInterval(tick, 250);

    // Browsers throttle (and Dia/Chrome may freeze) background tabs. Re-sync as
    // soon as the tab is visible or resumed instead of waiting for the next tick.
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') tick();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    document.addEventListener('resume', tick);
    window.addEventListener('focus', tick);
    window.addEventListener('pageshow', tick);

    tick();

    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('resume', tick);
      window.removeEventListener('focus', tick);
      window.removeEventListener('pageshow', tick);
    };
  }, [state.timerState]);

  // Handle timer completion
  useEffect(() => {
    if (state.timeLeft <= 0 && state.timerState === 'running') {
      // Complete first so a failing callback (e.g. audio) can never leave the
      // timer stuck at 00:00 in the running state.
      dispatch({ type: 'COMPLETE' });
      if (state.mode === 'pomodoro') {
        onPomodoroComplete(state.selectedCategory);
      }
      onTimerComplete?.(state.mode);
    }
  }, [
    state.timeLeft,
    state.timerState,
    state.mode,
    state.selectedCategory,
    onPomodoroComplete,
    onTimerComplete,
  ]);

  // Persist state changes
  useEffect(() => {
    if (!hydrated) return;

    if (state.timerState === 'idle' && state.pomodorosCompleted === 0) {
      clearSession();
    } else {
      saveSession(state);
    }
  }, [state, hydrated, saveSession, clearSession]);

  const { pomodoro, shortBreak, longBreak } = useSettingsStore();

  // Effect to update timer when settings change while idle
  useEffect(() => {
    if (state.timerState === 'idle') {
      dispatch({ type: 'SWITCH_MODE', payload: { mode: state.mode } });
    }
  }, [pomodoro, shortBreak, longBreak, state.timerState, state.mode]);

  return {
    state,
    dispatch,
    isInitialized: hydrated,
  };
}
