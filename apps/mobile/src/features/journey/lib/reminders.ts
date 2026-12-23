import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Journey } from '../types';

const DAILY_ID = 'daily-check-in';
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
  await Promise.all([DAILY_ID, START_ID].map((id) => Notifications.cancelScheduledNotificationAsync(id)));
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

  const start = new Date(journey.soberSince);
  // Chosen at midnight, told in the morning.
  if (start.getHours() < 9) start.setHours(9, 0, 0, 0);
  if (Date.parse(journey.soberSince) > Date.now()) {
    await Notifications.scheduleNotificationAsync({
      identifier: START_ID,
      content: { title: "C'est aujourd'hui", body: 'Le jour que tu as choisi est arrivé.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: start, channelId: CHANNEL_ID },
    });
  }
}
