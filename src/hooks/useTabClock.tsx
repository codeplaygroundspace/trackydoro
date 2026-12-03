'use client';

import { useEffect } from 'react';

import { TimerMode } from '@/types';

interface TabClockOptions {
  timeLeft: string;
  category?: string;
  mode: TimerMode;
  /** Set when a session just ended and nobody has acted on it yet. */
  finishedMode?: TimerMode | null;
}

const ALTERNATE_MS = 1500;

/**
 * Keeps the tab title in step with the timer. When a session ends, the title
 * says so, and alternates between two lines while the tab is in the
 * background so it catches the eye in the tab bar.
 */
const useTabClock = ({ timeLeft, category, mode, finishedMode }: TabClockOptions) => {
  useEffect(() => {
    if (finishedMode) {
      const lines =
        finishedMode === 'pomodoro'
          ? ['✓ Focus done', '☕ Break time']
          : ['☕ Break over', category ? `Back to ${category}` : 'Time to focus'];

      let index = 0;
      const show = () => {
        document.title = document.hidden ? lines[index] : `${lines[0]} - Trackydoro`;
      };
      show();
      const id = window.setInterval(() => {
        index = (index + 1) % lines.length;
        show();
      }, ALTERNATE_MS);
      document.addEventListener('visibilitychange', show);
      return () => {
        window.clearInterval(id);
        document.removeEventListener('visibilitychange', show);
      };
    }

    document.title =
      mode === 'pomodoro'
        ? `${timeLeft}${category ? ` ${category}` : ''} - Time to focus!`
        : `${timeLeft} - Break time`;
  }, [timeLeft, category, mode, finishedMode]);
};

export default useTabClock;
