'use client';

import { useState } from 'react';

import {
  getNotificationSupport,
  type NotificationSupport,
  requestNotificationPermission,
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

  const isOn = notificationsEnabled && support === 'granted';

  const handleToggle = async () => {
    if (isOn) {
      setNotificationsEnabled(false);
      return;
    }
    // Ask from inside the click so Safari shows the prompt.
    const result = support === 'granted' ? 'granted' : await requestNotificationPermission();
    setSupport(result);
    setNotificationsEnabled(result === 'granted');
  };

  const hint =
    support === 'unsupported'
      ? "This browser doesn't support notifications."
      : support === 'denied'
        ? "Notifications are blocked for this site. Allow them in your browser's site settings, then try again."
        : 'Get a notification when a pomodoro or break ends while you are in another tab or app.';

  return (
    <div className="mt-6 mb-6">
      <h4 className="text-lg font-semibold mb-3">Notifications</h4>
      <div className="p-4 border border-border rounded-lg flex items-start justify-between gap-4">
        <div>
          <p id="notifications-label" className="font-medium">
            Notify me when the timer ends
          </p>
          <p className="text-sm text-muted-foreground mt-1">{hint}</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={isOn}
          aria-labelledby="notifications-label"
          disabled={support === 'unsupported'}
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
