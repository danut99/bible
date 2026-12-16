import type { NotificationResponse } from 'expo-notifications';
import { Platform } from 'react-native';
import { momentKinds, type MomentKind } from './daily';
import { strings, type Lang } from './i18n';
import { nativeNotifications } from './notificationModule';

export type ReminderSettings = {
  morningEnabled: boolean;
  morningHour: number;
  morningMinute: number;
  middayEnabled: boolean;
  middayHour: number;
  middayMinute: number;
  eveningEnabled: boolean;
  eveningHour: number;
  eveningMinute: number;
};

export const defaultSettings: ReminderSettings = {
  morningEnabled: false,
  morningHour: 8,
  morningMinute: 0,
  middayEnabled: false,
  middayHour: 13,
  middayMinute: 30,
  eveningEnabled: false,
  eveningHour: 21,
  eveningMinute: 30,
};

export function formatHour(hour: number, minute: number) {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

const reminderText = {
  morning: ['notifMorningTitle', 'notifMorningBody'],
  midday: ['notifMiddayTitle', 'notifMiddayBody'],
  evening: ['notifEveningTitle', 'notifEveningBody'],
} as const;
const reminderChannelId = 'tova-reminders';

export function listenToMomentReminders(onOpen: (kind: MomentKind) => void) {
  const notifications = nativeNotifications;
  if (!notifications) return;
  let lastHandled: string | undefined;

  const handleResponse = (response: NotificationResponse | null) => {
    if (!response || response.actionIdentifier !== notifications.DEFAULT_ACTION_IDENTIFIER) return;
    const { request, date } = response.notification;
    const { data, title, body } = request.content;
    const kind = momentKinds.find(value => value === data?.momentKind) ?? momentKinds.find(value => {
      // Older reminders were already scheduled without a route in their payload.
      const [titleKey, bodyKey] = reminderText[value];
      return Object.values(strings).some(t => t[titleKey] === title && t[bodyKey] === body);
    });
    const key = `${request.identifier}-${date}`;
    if (!kind || key === lastHandled) return;
    lastHandled = key;
    onOpen(kind);
    notifications.clearLastNotificationResponse();
  };

  const subscription = notifications.addNotificationResponseReceivedListener(handleResponse);
  handleResponse(notifications.getLastNotificationResponse());
  return () => subscription.remove();
}

if (nativeNotifications) {
  nativeNotifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export type ReminderSyncResult = 'ok' | 'web' | 'denied' | 'error' | 'superseded';

let syncQueue: Promise<unknown> = Promise.resolve();
let latestSync = 0;

// Each sync cancels and recreates every reminder, so overlapping runs could leave duplicates.
// Run them one at a time and skip any request that a newer one has already replaced.
export function syncReminders(settings: ReminderSettings, lang: Lang = 'ro'): Promise<ReminderSyncResult> {
  const request = ++latestSync;
  const run = syncQueue.then(() => request === latestSync ? applyReminders(settings, lang) : 'superseded' as const);
  syncQueue = run.catch(() => undefined);
  return run;
}

async function applyReminders(settings: ReminderSettings, lang: Lang): Promise<ReminderSyncResult> {
  if (!nativeNotifications) return 'web';
  try {
    return await scheduleReminders(nativeNotifications, settings, lang);
  } catch (error) {
    console.error('Could not schedule Tova reminders', error);
    return 'error';
  }
}

async function scheduleReminders(
  notifications: NonNullable<typeof nativeNotifications>,
  settings: ReminderSettings,
  lang: Lang,
): Promise<ReminderSyncResult> {
  const t = strings[lang];
  await notifications.cancelAllScheduledNotificationsAsync();

  if (!settings.morningEnabled && !settings.middayEnabled && !settings.eveningEnabled) {
    return 'ok';
  }

  const channelId = Platform.OS === 'android' ? reminderChannelId : undefined;
  if (channelId) {
    await notifications.setNotificationChannelAsync(channelId, {
      name: t.reminderChannelName,
      importance: notifications.AndroidImportance.DEFAULT,
    });
  }

  const current = await notifications.getPermissionsAsync();
  let status = current.status;
  if (status !== 'granted') {
    const requested = await notifications.requestPermissionsAsync();
    status = requested.status;
  }
  if (status !== 'granted') return 'denied';

  for (const kind of momentKinds) {
    if (!settings[`${kind}Enabled`]) continue;
    const [titleKey, bodyKey] = reminderText[kind];
    await notifications.scheduleNotificationAsync({
      content: {
        title: t[titleKey],
        body: t[bodyKey],
        data: { momentKind: kind },
      },
      trigger: {
        type: notifications.SchedulableTriggerInputTypes.DAILY,
        hour: settings[`${kind}Hour`],
        minute: settings[`${kind}Minute`],
        channelId,
      },
    });
  }

  return 'ok';
}
