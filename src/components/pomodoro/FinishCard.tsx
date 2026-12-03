'use client';

import { motion, useReducedMotion } from 'motion/react';
import { useState } from 'react';

import {
  getNotificationSupport,
  type NotificationSupport,
  requestNotificationPermission,
  showTestNotification,
} from '@/lib/notifications';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/store/useSettingsStore';
import { TimerMode } from '@/types';

export interface FinishedSession {
  mode: TimerMode;
  minutes: number;
  project?: string;
}

interface FinishCardProps {
  finished: FinishedSession;
  /** The focus round that starts next, for the "Ready for round N?" line. */
  nextRound: number;
  onPrimary: () => void;
  onSecondary: () => void;
}

const buttonBase =
  'px-3.5 py-1.5 rounded-full text-sm cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring';

/**
 * Shown under the timer when a session ends: what finished and what's next.
 * After focus it also offers browser notifications, the moment they make sense.
 */
export function FinishCard({ finished, nextRound, onPrimary, onSecondary }: FinishCardProps) {
  const reduceMotion = useReducedMotion();
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const setNotificationsEnabled = useSettingsStore((s) => s.setNotificationsEnabled);
  // Only rendered client-side after a timer ends, so reading the browser here is safe.
  const [support, setSupport] = useState<NotificationSupport>(getNotificationSupport);
  const [justEnabled, setJustEnabled] = useState(false);
  const [noAnswer, setNoAnswer] = useState(false);

  const isFocus = finished.mode === 'pomodoro';
  const title = isFocus ? 'Focus done' : "Break's over";
  const detail = isFocus
    ? `${finished.minutes} min${finished.project ? ` on ${finished.project}` : ''}`
    : `Ready for round ${nextRound}?`;

  const offerNotifications =
    isFocus && (justEnabled || (!notificationsEnabled && support !== 'unsupported'));

  const enableNotifications = async () => {
    // Ask from inside the click so Safari shows the prompt.
    const result = support === 'granted' ? 'granted' : await requestNotificationPermission();
    setSupport(result);
    setNoAnswer(result === 'default');
    if (result === 'granted') {
      setNotificationsEnabled(true);
      setJustEnabled(true);
      showTestNotification();
    }
  };

  return (
    <motion.div
      role="status"
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
      transition={{ duration: reduceMotion ? 0.15 : 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        'w-[26rem] max-w-[calc(100vw-2rem)] rounded-2xl px-4 py-3 text-left',
        'border border-glass-border bg-glass-popover backdrop-blur-xl backdrop-saturate-150',
        'shadow-[inset_0_1px_0_var(--glass-highlight),0_24px_60px_-16px_var(--glass-shadow)]',
        isFocus && 'border-(--break-border)',
      )}
    >
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="text-xl leading-none">
          {isFocus ? '🍅' : '☕'}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-foreground">{title}</p>
          <p className="text-sm text-muted-foreground truncate">{detail}</p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            onClick={onSecondary}
            className={cn(
              buttonBase,
              'text-muted-foreground hover:bg-glass-item-hover hover:text-foreground',
            )}
          >
            {isFocus ? 'Skip break' : 'Not yet'}
          </button>
          <button
            type="button"
            onClick={onPrimary}
            className={cn(
              buttonBase,
              'font-semibold bg-primary text-primary-foreground hover:bg-primary/85',
            )}
          >
            {isFocus ? 'Start break' : 'Start focus'}
          </button>
        </div>
      </div>

      {offerNotifications && (
        <div className="mt-3 border-t border-glass-border pt-2.5 text-xs text-muted-foreground">
          {justEnabled ? (
            <span>✓ You&apos;ll get a notification next time.</span>
          ) : noAnswer ? (
            <span>
              Your browser didn&apos;t ask. Allow notifications from the bell or lock icon next to
              the address.
            </span>
          ) : support === 'denied' ? (
            <span>Notifications are blocked in your browser settings.</span>
          ) : (
            <button
              type="button"
              onClick={enableNotifications}
              className="cursor-pointer rounded underline underline-offset-2 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              Get notified next time
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
