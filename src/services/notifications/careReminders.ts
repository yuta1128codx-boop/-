import * as Notifications from "expo-notifications";

import type { PetProfile, ScheduleItem } from "../../domain/carepaw";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true
  })
});

export type ReminderSyncResult = {
  granted: boolean;
  scheduled: number;
};

export const syncMedicationReminders = async (pet: PetProfile | null): Promise<ReminderSyncResult> => {
  if (!pet) {
    return { granted: false, scheduled: 0 };
  }

  const granted = await ensureReminderPermission();
  if (!granted) {
    return { granted: false, scheduled: 0 };
  }

  const medications = pet.schedule.filter(isMedicationSchedule);
  let scheduled = 0;

  for (const item of medications) {
    const time = parseDailyTime(item.time);
    if (!time) {
      continue;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: `${pet.name}の薬`,
        body: `${item.time} ${item.title}${item.detail ? ` / ${item.detail}` : ""}`,
        data: {
          petId: pet.id,
          scheduleItemId: item.id
        }
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: time.hour,
        minute: time.minute
      }
    });
    scheduled += 1;
  }

  return { granted: true, scheduled };
};

const ensureReminderPermission = async (): Promise<boolean> => {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
};

const isMedicationSchedule = (item: ScheduleItem): boolean =>
  item.kind === "medication" || /薬|ラプロス|錠|服薬|補液/.test(`${item.title}${item.detail}`);

const parseDailyTime = (value: string): { hour: number; minute: number } | null => {
  const match = value.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) {
    return null;
  }

  const hour = Number(match[1]);
  const minute = Number(match[2]);

  if (!Number.isInteger(hour) || !Number.isInteger(minute) || hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return null;
  }

  return { hour, minute };
};
