import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { IntegrationIssue, reminderItems } from './policy';
const key = 'hanzi-path:reminders:v1', prefix = 'hanzi:';
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(task: () => Promise<T>) {
  const next = queue.then(task); queue = next.catch(() => {}); return next;
}
// Permission is requested only by an explicit button, never at app startup.
// Runs when this module loads at startup; a failure must not stop the app.
try {
  Notifications.setNotificationHandler({ handleNotification: async () => ({
    shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false,
  }) });
} catch { /* Reminders report themselves unavailable when used. */ }
async function cancelOwned() {
  const current = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(current.filter(item => item.identifier.startsWith(prefix)).map(item => Notifications.cancelScheduledNotificationAsync(item.identifier)));
}
export async function reminderStatus() {
  const permission = await Notifications.getPermissionsAsync();
  const saved = JSON.parse(await AsyncStorage.getItem(key) ?? '{"enabled":false}');
  return { enabled: saved.enabled === true && permission.granted, granted: permission.granted, canAskAgain: permission.canAskAgain, time: typeof saved.time === 'string' ? saved.time : '20:00' };
}
export async function reminderPermission() {
  const current = await Notifications.getPermissionsAsync();
  const permission = current.granted || !current.canAskAgain ? current : await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: false },
  });
  return { ok: true, granted: permission.granted, canAskAgain: permission.canAskAgain };
}
export async function configureReminders(enabled: boolean, input: unknown, explicit: boolean) {
  const items = reminderItems(input);
  return serial(async () => {
    const old = await reminderStatus();
    if (!explicit && !old.enabled) return { ok: false, error: 'reminders-disabled' };
    if (enabled && !old.granted) throw new IntegrationIssue(old.canAskAgain ? 'notification-permission' : 'notification-settings');
    await cancelOwned();
    try {
      if (enabled) for (const item of items) {
        let trigger: Notifications.NotificationTriggerInput;
        if (item.repeat === 'daily' && typeof item.hour === 'number' && typeof item.minute === 'number') {
          trigger = { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: item.hour, minute: item.minute };
        } else if (typeof item.at === 'string') {
          trigger = { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(item.at) };
        } else throw new IntegrationIssue('invalid-reminders');
        await Notifications.scheduleNotificationAsync({ identifier: prefix + item.id, content: { title: item.title, body: item.body }, trigger });
      }
      const daily = items.find(item => item.repeat === 'daily');
      const time = daily ? `${String(daily.hour).padStart(2, '0')}:${String(daily.minute).padStart(2, '0')}` : old.time;
      await AsyncStorage.setItem(key, JSON.stringify({ enabled, time }));
      return { ok: true, ...(await reminderStatus()) };
    } catch {
      await cancelOwned();
      await AsyncStorage.setItem(key, JSON.stringify({ enabled: false }));
      throw new IntegrationIssue('notification-schedule');
    }
  });
}
export async function clearReminders() {
  await configureReminders(false, [], true);
}
