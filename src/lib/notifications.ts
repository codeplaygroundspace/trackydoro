import type { TimerMode } from '@/types';

export type NotificationSupport = 'unsupported' | NotificationPermission;

export function getNotificationSupport(): NotificationSupport {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

/** Must be called from a click handler: Safari ignores requests made outside a user gesture. */
export async function requestNotificationPermission(): Promise<NotificationSupport> {
  if (getNotificationSupport() === 'unsupported') return 'unsupported';
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

export function showTimerNotification(finishedMode: TimerMode, categoryName?: string) {
  if (getNotificationSupport() !== 'granted') return;

  const title = finishedMode === 'pomodoro' ? 'Pomodoro done' : 'Break over';
  const body =
    finishedMode === 'pomodoro'
      ? categoryName
        ? `Nice work on ${categoryName}. Time for a break.`
        : 'Nice work. Time for a break.'
      : 'Ready to focus again?';

  try {
    // The tag makes a second open tab replace this notification instead of stacking another.
    const notification = new Notification(title, {
      body,
      tag: 'trackydoro-timer',
      icon: '/favicon.ico',
    });
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
  } catch {
    // Android Chrome only allows notifications from a service worker and throws here.
  }
}
