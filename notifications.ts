import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { strings, type Lang } from './i18n';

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

export async function syncReminders(settings: ReminderSettings, lang: Lang = 'ro'): Promise<'ok' | 'web' | 'denied'> {
  if (Platform.OS === 'web') return 'web';
  const t = strings[lang];

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    return 'denied';
  }

  if (!settings.morningEnabled && !settings.middayEnabled && !settings.eveningEnabled) {
    return 'ok';
  }

  const current = await Notifications.getPermissionsAsync();
  let status = current.status;
  if (status !== 'granted') {
    const requested = await Notifications.requestPermissionsAsync();
    status = requested.status;
  }
  if (status !== 'granted') return 'denied';

  if (settings.morningEnabled) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: t.notifMorningTitle,
        body: t.notifMorningBody,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: settings.morningHour,
        minute: settings.morningMinute,
      },
    });
  }

  if (settings.middayEnabled) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: t.notifMiddayTitle,
        body: t.notifMiddayBody,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: settings.middayHour,
        minute: settings.middayMinute,
      },
    });
  }

  if (settings.eveningEnabled) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: t.notifEveningTitle,
        body: t.notifEveningBody,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: settings.eveningHour,
        minute: settings.eveningMinute,
      },
    });
  }

  return 'ok';
}
