import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { listTemplates } from "../db/templates";
import { getSetting } from "../db";

const CHANNEL = "pengingat-latihan";

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: "Pengingat latihan",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.granted;
}

/** Jadwalkan ulang pengingat mingguan untuk setiap hari latihan. */
export async function syncReminders(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if ((await getSetting("reminder_on", "0")) !== "1") return;
  const [hh, mm] = (await getSetting("reminder_time", "17:30")).split(":").map((x) => parseInt(x, 10));
  const templates = await listTemplates();
  for (const t of templates) {
    if (t.dow === null) continue;
    await Notifications.scheduleNotificationAsync({
      content: { title: "Waktunya latihan", body: `${t.name}. Ketuk untuk mulai.` },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: t.dow + 1, // 1 = Minggu
        hour: hh,
        minute: mm,
        channelId: CHANNEL,
      },
    });
  }
}
