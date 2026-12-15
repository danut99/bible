import { beforeEach, describe, expect, it, vi } from 'vitest';

const notifications = vi.hoisted(() => ({
  cancelAllScheduledNotificationsAsync: vi.fn(),
  scheduleNotificationAsync: vi.fn(),
}));

vi.mock('react-native', () => ({ Platform: { OS: 'ios' } }));
vi.mock('expo-notifications', () => ({
  ...notifications,
  setNotificationHandler: vi.fn(),
  setNotificationChannelAsync: vi.fn(),
  getPermissionsAsync: vi.fn(async () => ({ status: 'granted' })),
  requestPermissionsAsync: vi.fn(),
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
  AndroidImportance: { DEFAULT: 3 },
}));

const { defaultSettings, syncReminders } = await import('./notifications');

describe('syncReminders', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('applies rapid changes one at a time and keeps only the latest settings', async () => {
    let releaseFirst = () => {};
    notifications.cancelAllScheduledNotificationsAsync
      .mockImplementationOnce(() => new Promise<void>(resolve => { releaseFirst = resolve; }));

    const first = syncReminders({ ...defaultSettings, morningEnabled: true, morningHour: 7 });
    await vi.waitFor(() => expect(notifications.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1));
    const skipped = syncReminders({ ...defaultSettings, morningEnabled: true, morningHour: 8 });
    const latest = syncReminders({ ...defaultSettings, morningEnabled: true, morningHour: 9 });
    await new Promise(resolve => setTimeout(resolve, 10));
    expect(notifications.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);

    releaseFirst();
    await expect(Promise.all([first, skipped, latest])).resolves.toEqual(['ok', 'superseded', 'ok']);
    expect(notifications.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(2);
    expect(notifications.scheduleNotificationAsync.mock.calls.map(([request]) => request.trigger.hour))
      .toEqual([7, 9]);
  });

  it('reports an error and keeps later syncs working', async () => {
    notifications.scheduleNotificationAsync.mockRejectedValueOnce(new Error('scheduler unavailable'));

    await expect(syncReminders({ ...defaultSettings, eveningEnabled: true })).resolves.toBe('error');
    await expect(syncReminders({ ...defaultSettings, eveningEnabled: true })).resolves.toBe('ok');
  });
});
