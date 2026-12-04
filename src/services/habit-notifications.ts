import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type {
  AppSettings,
  Habit,
  OccurrenceRecord,
} from '../types/habit';
import { getOccurrencesForDate } from '../utils/habit-schedule';

const APP_NOTIFICATION_KEY = 'habitFlow';
const SCHEDULE_DAYS = 30;
const MAX_SCHEDULED_NOTIFICATIONS = 450;

Notifications.setNotificationHandler({
  handleNotification: async notification => ({
    shouldPlaySound:
      notification.request.content.data?.soundEnabled === true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

let syncQueue: Promise<void> = Promise.resolve();

async function cancelHabitNotifications() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();

  const ownNotifications = scheduled.filter(
    item => item.content.data?.source === APP_NOTIFICATION_KEY
  );

  await Promise.all(
    ownNotifications.map(item =>
      Notifications.cancelScheduledNotificationAsync(item.identifier)
    )
  );
}

async function prepareNotificationChannel(settings: AppSettings) {
  if (Platform.OS !== 'android') return undefined;

  const soundPart = settings.sound ? 'sound' : 'silent';
  const vibrationPart = settings.vibration ? 'vibrate' : 'quiet';
  const channelId = `habit-reminders-${soundPart}-${vibrationPart}`;

  await Notifications.setNotificationChannelAsync(channelId, {
    name: 'Habit reminders',
    description: 'Reminders for your scheduled habits',
    importance: Notifications.AndroidImportance.HIGH,
    sound: settings.sound ? 'default' : null,
    vibrationPattern: settings.vibration ? [0, 250, 200, 250] : [0],
    enableVibrate: settings.vibration,
    enableLights: true,
    lightColor: '#8064C8',
  });

  return channelId;
}

async function requestNotificationPermission() {
  let permission = await Notifications.getPermissionsAsync();

  const provisional =
    permission.ios?.status ===
    Notifications.IosAuthorizationStatus.PROVISIONAL;

  if (permission.granted || provisional) return true;

  permission = await Notifications.requestPermissionsAsync();

  return (
    permission.granted ||
    permission.ios?.status ===
      Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

async function performSync(
  habits: Habit[],
  records: OccurrenceRecord[],
  settings: AppSettings
) {
  if (Platform.OS === 'web') return;

  await cancelHabitNotifications();

  const reminders = habits.filter(
    habit => habit.active && habit.reminderEnabled
  );

  if (!settings.notifications || reminders.length === 0) return;

  const channelId = await prepareNotificationChannel(settings);
  const permitted = await requestNotificationPermission();

  if (!permitted) return;

  const now = new Date();
  const scheduled: Array<{
    habit: Habit;
    date: Date;
    occurrenceDate: string;
    time: string;
  }> = [];

  for (let offset = 0; offset < SCHEDULE_DAYS; offset += 1) {
    const day = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + offset
    );

    const occurrences = getOccurrencesForDate(habits, records, day);

    for (const occurrence of occurrences) {
      if (
        occurrence.status !== 'pending' ||
        !occurrence.habit.reminderEnabled
      ) {
        continue;
      }

      const [hour, minute] = occurrence.time.split(':').map(Number);

      const notificationDate = new Date(
        day.getFullYear(),
        day.getMonth(),
        day.getDate(),
        hour,
        minute
      );

      notificationDate.setMinutes(
        notificationDate.getMinutes() -
          (occurrence.habit.reminderMinutesBefore ?? 15)
      );

      if (notificationDate.getTime() <= Date.now()) continue;

      scheduled.push({
        habit: occurrence.habit,
        date: notificationDate,
        occurrenceDate: occurrence.date,
        time: occurrence.time,
      });
    }
  }

  scheduled.sort((a, b) => a.date.getTime() - b.date.getTime());

  for (const item of scheduled.slice(0, MAX_SCHEDULED_NOTIFICATIONS)) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `${item.habit.icon || '✨'} ${item.habit.name}`,
        body:
          item.habit.reminderMessage?.trim() ||
          item.habit.name,
        data: {
          source: APP_NOTIFICATION_KEY,
          habitId: item.habit.id,
          date: item.occurrenceDate,
          time: item.time,
          soundEnabled: settings.sound,
        },
        sound: settings.sound ? 'default' : undefined,
        ...(Platform.OS === 'android' && channelId
          ? { channelId }
          : {}),
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: item.date,
      },
    });
  }
}

export function syncHabitNotifications(
  habits: Habit[],
  records: OccurrenceRecord[],
  settings: AppSettings
): Promise<void> {
  syncQueue = syncQueue
    .then(() => performSync(habits, records, settings))
    .catch(error => {
      console.warn('HabitFlow notification sync failed:', error);
    });

  return syncQueue;
}
