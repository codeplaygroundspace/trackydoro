'use client';

import { useState } from 'react';

import {
  getNotificationSupport,
  type NotificationSupport,
  requestNotificationPermission,
  showTestNotification,
} from '@/lib/notifications';
import { cn } from '@/lib/utils';
import { useSettingsStore } from '@/store/useSettingsStore';

/**
 * Opt-in for a browser notification when a pomodoro or break ends.
 * Applies straight away, separate from the duration form's Save button,
 * because the browser's permission prompt can't wait for Save.
 */
export function NotificationSetting() {
  const notificationsEnabled = useSettingsStore((s) => s.notificationsEnabled);
  const setNotificationsEnabled = useSettingsStore((s) => s.setNotificationsEnabled);
  // Settings only renders client-side after a click, so reading the browser here is safe.
  const [support, setSupport] = useState<NotificationSupport>(getNotificationSupport);
  // The browser gave no answer: the prompt was closed, or Chrome hid it behind
  // a bell icon or stopped asking after earlier dismissals.
  const [noAnswer, setNoAnswer] = useState(false);

  const isOn = notificationsEnabled && support === 'granted';

  const handleToggle = async () => {
    if (isOn) {
      setNotificationsEnabled(false);
      return;
    }
    // Ask from inside the click so Safari shows the prompt.
    const result = support === 'granted' ? 'granted' : await requestNotificationPermission();
    setSupport(result);
    setNoAnswer(result === 'default');
    setNotificationsEnabled(result === 'granted');
    if (result === 'granted') showTestNotification();
  };

  const hint =
    support === 'unsupported'
      ? "This browser doesn't support notifications."
      : support === 'denied'
        ? 'Notifications are blocked for this site. Click the lock or settings icon next to the address, allow notifications, then reload.'
        : noAnswer
          ? "Your browser didn't ask. Click the bell or lock icon next to the address, choose Allow, then switch this on again."
          : 'Get a notification when a pomodoro or break ends while you are in another tab or app.';

  return (
    <div className="mt-6 mb-6">
      <h4 className="text-lg font-semibold mb-3">Notifications</h4>
      <div className="p-4 border border-border rounded-lg flex items-start justify-between gap-4">
        <div>
          <p id="notifications-label" className="font-medium">
            Notify me when the timer ends
          </p>
          <p
            className={cn(
              'text-sm mt-1',
              noAnswer || support === 'denied' ? 'text-foreground' : 'text-muted-foreground',
            )}
            aria-live="polite"
          >
            {hint}
          </p>
          {isOn && (
            <button
              type="button"
              onClick={showTestNotification}
              className="mt-2 cursor-pointer rounded text-sm text-muted-foreground underline underline-offset-2 outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              Send a test notification
            </button>
          )}
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isOn}
          aria-labelledby="notifications-label"
          // Blocked or unsupported: the switch can't do anything, the hint says what to do.
          disabled={support === 'unsupported' || support === 'denied'}
          onClick={handleToggle}
          className={cn(
            'relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 cursor-pointer',
            'outline-none focus-visible:ring-2 focus-visible:ring-ring',
            'disabled:cursor-not-allowed disabled:opacity-50',
            isOn ? 'bg-primary' : 'bg-muted ring-1 ring-inset ring-border',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'absolute left-0.5 top-0.5 size-5 rounded-full bg-background shadow transition-transform duration-200',
              isOn && 'translate-x-5',
            )}
          />
        </button>
      </div>
    </div>
  );
}
