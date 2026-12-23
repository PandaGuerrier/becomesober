import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Journey } from '../types';

const DAILY_ID = 'daily-check-in';
/** Followed by the date: timers can start at different moments. */
const START_ID = 'start-day';
const CHANNEL_ID = 'reminders';

export const DAILY_HOUR = 17;
export const CHECK_IN_URL = 'becomesober://checkin';

export async function remindersAllowed(): Promise<boolean> {
  return (await Notifications.getPermissionsAsync()).granted;
}

export async function askForReminders(): Promise<boolean> {
  // Android 13 only prompts once a channel exists.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Rappels',
      // eslint-disable-next-line import/namespace -- exported through a types file the rule can't read
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  if (await remindersAllowed()) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/**
 * Programs the phone itself: nothing to send from a server, and it works offline. The texts
 * show on a locked screen, so they never say what is being quit.
 */
export async function scheduleReminders(journey: Journey | null) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter(({ identifier }) => identifier === DAILY_ID || identifier.startsWith(START_ID))
      .map(({ identifier }) => Notifications.cancelScheduledNotificationAsync(identifier)),
  );
  if (!journey || !(await remindersAllowed())) return;

  if (journey.dailyReminder) {
    await Notifications.scheduleNotificationAsync({
      identifier: DAILY_ID,
      content: {
        title: "Comment s'est passée ta journée ?",
        body: 'Prends un instant pour toi.',
        data: { url: CHECK_IN_URL },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: DAILY_HOUR,
        minute: 0,
        channelId: CHANNEL_ID,
      },
    });
  }

  // When a countdown reaches zero. Timers starting together say it once.
  const starts = new Set(journey.timers.map((timer) => timer.soberSince));
  for (const start of starts) {
    if (Date.parse(start) <= Date.now()) continue;
    await Notifications.scheduleNotificationAsync({
      identifier: `${START_ID}-${start}`,
      content: { title: "C'est TON moment", body: 'Ton compteur démarre maintenant.', sound: 'default' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(start), channelId: CHANNEL_ID },
    });
  }
}
