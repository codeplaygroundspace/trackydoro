import type { TimerMode } from '@/types';

export type NotificationSupport = 'unsupported' | NotificationPermission;

export function getNotificationSupport(): NotificationSupport {
  if (typeof window === 'undefined' || !('Notification' in window)) return 'unsupported';
  return Notification.permission;
}

/** Must be called from a click handler: Safari ignores requests made outside a user gesture. */
export async function requestNotificationPermission(): Promise<NotificationSupport> {
  if (getNotificationSupport() === 'unsupported') return 'unsupported';
  // Register early, so the first notification on Android doesn't wait for it.
  void getServiceWorker();
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission;
  }
}

let registration: Promise<ServiceWorkerRegistration | null> | null = null;

/**
 * The small service worker in public/notifications-sw.js. Chrome on Android only allows
 * notifications through a service worker (new Notification() throws there).
 */
function getServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return Promise.resolve(null);
  }
  registration ??= navigator.serviceWorker
    .register('/notifications-sw.js')
    .then(() => navigator.serviceWorker.ready)
    .catch((error) => {
      console.error('Could not register the notification service worker:', error);
      registration = null;
      return null;
    });
  return registration;
}

async function notify(title: string, body: string) {
  if (getNotificationSupport() !== 'granted') return;
  // The tag makes a second open tab replace this notification instead of stacking another.
  const options: NotificationOptions = { body, tag: 'trackydoro-timer', icon: '/favicon.ico' };

  try {
    const notification = new Notification(title, options);
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
    return;
  } catch {
    // Android Chrome only allows notifications from a service worker and throws here.
  }

  try {
    const sw = await getServiceWorker();
    await sw?.showNotification(title, options);
  } catch (error) {
    console.error('Could not show a notification:', error);
  }
}

export function showTimerNotification(finishedMode: TimerMode, categoryName?: string) {
  const title = finishedMode === 'pomodoro' ? 'Pomodoro done' : 'Break over';
  const body =
    finishedMode === 'pomodoro'
      ? categoryName
        ? `Nice work on ${categoryName}. Time for a break.`
        : 'Nice work. Time for a break.'
      : 'Ready to focus again?';
  void notify(title, body);
}

/** Lets people check notifications work without waiting for a timer to end. */
export function showTestNotification() {
  void notify('Notifications are on', "You'll get one like this when a pomodoro or break ends.");
}
