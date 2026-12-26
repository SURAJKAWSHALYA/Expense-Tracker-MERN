import { LocalNotifications } from '@capacitor/local-notifications';
import { PushNotifications } from '@capacitor/push-notifications';
import { Preferences } from '@capacitor/preferences';
import { isNativePlatform } from './platform';

const SEEN_LOCAL_IDS_KEY = 'ck_seen_local_notifs';

let listenersInitialized = false;

export async function requestMobileNotificationPermissions() {
  if (!isNativePlatform()) return { granted: false };
  try {
    const localPerm = await LocalNotifications.checkPermissions();
    if (localPerm.display === 'prompt' || localPerm.display === 'prompt-with-rationale') {
      await LocalNotifications.requestPermissions();
    }
    const finalLocal = await LocalNotifications.checkPermissions();
    return { granted: finalLocal.display === 'granted' };
  } catch {
    return { granted: false };
  }
}

export async function initMobileNotificationListeners(onNavigate) {
  if (!isNativePlatform() || listenersInitialized) return;
  listenersInitialized = true;

  try {
    LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
      const link = event?.notification?.extra?.link || '/notifications';
      if (onNavigate && typeof link === 'string') {
        onNavigate(link);
      }
    });
  } catch {
    // Ignore unsupported platform listener errors
  }

  // Only register remote push notifications cleanly without crashing if FCM/APNs config is omitted
  try {
    const pushPerm = await PushNotifications.checkPermissions();
    if (pushPerm.receive === 'granted') {
      await PushNotifications.register().catch(() => {});
    }
    PushNotifications.addListener('pushNotificationActionPerformed', (action) => {
      const route = action?.notification?.data?.link || '/notifications';
      if (onNavigate && typeof route === 'string') {
        onNavigate(route);
      }
    });
  } catch {
    // Remote push stays optional when Firebase/APNs credentials are configured separately
  }
}

/**
 * Surfaces newly created unread MongoDB notifications (e.g. Budget 80%/100%/Exceeded alerts,
 * Goal completions) as local native OS status-bar alerts, deduplicated by MongoDB ID.
 */
export async function syncUnreadToLocalAlerts(notifications = []) {
  if (!isNativePlatform() || !Array.isArray(notifications) || notifications.length === 0) return;

  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') return;

    const { value } = await Preferences.get({ key: SEEN_LOCAL_IDS_KEY });
    const seen = new Set(value ? JSON.parse(value) : []);

    const unreadImportant = notifications.filter(
      (n) => n && !n.isRead && n._id && !seen.has(n._id) && ['budget', 'goal', 'security'].includes(n.category)
    );
    if (unreadImportant.length === 0) return;

    const toSchedule = unreadImportant.slice(0, 3).map((n, index) => {
      seen.add(n._id);
      return {
        id: Math.abs(Array.from(String(n._id)).reduce((acc, ch) => (acc * 31 + ch.charCodeAt(0)) | 0, 1)) % 2147483000 + index,
        title: n.title || 'CoinKeeper LK Alert',
        body: n.message || 'You have a new financial update.',
        extra: { link: n.link || '/notifications' },
      };
    });

    await LocalNotifications.schedule({ notifications: toSchedule });

    const boundedSeen = Array.from(seen).slice(-80);
    await Preferences.set({ key: SEEN_LOCAL_IDS_KEY, value: JSON.stringify(boundedSeen) });
  } catch {
    // Do not interrupt dashboard flow on notification permission/OS limits
  }
}
