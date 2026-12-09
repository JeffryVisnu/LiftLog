import React, { useCallback, useEffect, useState } from "react";
import { Pressable, ScrollView, View, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "../theme/theme";
import { Text } from "../components/Text";
import { Icon } from "../components/Icon";
import { Button } from "../components/Button";
import { Chip, ChipRow, ChipWrap } from "../components/Chip";
import { SettingCard, SettingRow } from "../components/SettingRow";
import { Toggle } from "../components/Toggle";
import { SegmentedControl } from "../components/SegmentedControl";
import { Sheet } from "../components/Sheet";
import { Stepper } from "../components/Field";
import { getSetting, setSetting } from "../db";
import { listTemplates, setTemplateDay } from "../db/templates";
import { ensurePermission, syncReminders } from "../lib/reminders";
import { exportData } from "../lib/exportData";
import { useSnackbar } from "../store/snackbar";
import { bumpData } from "../store/dataVersion";
import { DAY_LONG } from "../lib/describe";
import { DAYS_SHORT } from "../lib/format";
import type { Template } from "../lib/types";

const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Sen..Min

export default function Pengaturan() {
  const insets = useSafeAreaInsets();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [dayEdit, setDayEdit] = useState<number | null>(null);
  const [reminderOn, setReminderOn] = useState(false);
  const [time, setTime] = useState("17:30");
  const [timeEdit, setTimeEdit] = useState<{ h: number; m: number } | null>(null);
  const [autoRest, setAutoRest] = useState(false);
  const [restSeconds, setRestSeconds] = useState("90");
  const [unit, setUnit] = useState<"kg" | "lb">("kg");
  const [exporting, setExporting] = useState<null | "csv" | "json">(null);
  const toast = (m: string) => useSnackbar.getState().show(m);

  const load = useCallback(async () => {
    setTemplates(await listTemplates());
    setReminderOn((await getSetting("reminder_on", "0")) === "1");
    setTime(await getSetting("reminder_time", "17:30"));
    setAutoRest((await getSetting("auto_rest", "0")) === "1");
    setRestSeconds(await getSetting("rest_seconds", "90"));
    setUnit((await getSetting("unit", "kg")) as "kg" | "lb");
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const byDow = (dow: number) => templates.find((t) => t.dow === dow) ?? null;

  const assign = async (dow: number, templateId: number | null) => {
    await setTemplateDay(dow, templateId);
    setTemplates(await listTemplates());
    setDayEdit(null);
    bumpData();
    syncReminders().catch(() => {});
  };

  const toggleReminder = async (on: boolean) => {
    if (on && !(await ensurePermission())) {
      toast("Izin notifikasi ditolak. Aktifkan di pengaturan Android.");
      return;
    }
    setReminderOn(on);
    await setSetting("reminder_on", on ? "1" : "0");
    await syncReminders().catch(() => {});
  };

  const saveTime = async (h: number, m: number) => {
    const v = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    setTime(v);
    setTimeEdit(null);
    await setSetting("reminder_time", v);
    await syncReminders().catch(() => {});
  };

  const doExport = async (f: "csv" | "json") => {
    setExporting(f);
    try {
      await exportData(f);
    } catch (e) {
      toast("Ekspor gagal. Coba lagi.");
    } finally {
      setExporting(null);
    }
  };

  const scheduledCount = templates.filter((t) => t.dow !== null).length;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + theme.space[2], paddingHorizontal: theme.space[4], paddingBottom: insets.bottom + theme.space[10], gap: theme.space[5] }}>
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Kembali" style={styles.iconBtn}>
            <Icon name="chevron-right" color={theme.colors.text} />
          </Pressable>
          <Text variant="title-xl" accessibilityRole="header">
            Pengaturan
          </Text>
        </View>

        <View style={{ gap: theme.space[2] }}>
          <Text variant="label" color="text-muted">
            Jadwal latihan
          </Text>
          <View style={styles.card}>
            <Text variant="body" color="text-muted">
              Ketuk hari untuk memilih template. {scheduledCount} hari latihan per minggu.
            </Text>
            <ChipRow>
              {WEEK_ORDER.map((d) => (
                <Chip key={d} size="small" selected={!!byDow(d)} onPress={() => setDayEdit(d)} title={`${DAY_LONG[d]}: ${byDow(d)?.name ?? "istirahat"}`}>
                  {DAYS_SHORT[d]}
                </Chip>
              ))}
            </ChipRow>
            <View style={{ gap: theme.space[1] }}>
              {WEEK_ORDER.filter((d) => byDow(d)).map((d) => (
                <View key={d} style={styles.schedRow}>
                  <Text variant="body-lg" style={{ width: 44, fontFamily: "Montserrat_700Bold" }}>
                    {DAYS_SHORT[d]}
                  </Text>
                  <Text variant="body-lg" color="text-muted" style={{ flex: 1 }} numberOfLines={1}>
                    {byDow(d)!.name}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={{ gap: theme.space[2] }}>
          <Text variant="label" color="text-muted">
            Pengingat
          </Text>
          <SettingCard>
            <SettingRow title="Pengingat latihan" description="Notifikasi pada hari latihan.">
              <Toggle label="Pengingat latihan" checked={reminderOn} onChange={toggleReminder} />
            </SettingRow>
            <SettingRow title="Jam pengingat" description={reminderOn ? `Setiap hari latihan pukul ${time}.` : "Nyalakan pengingat untuk memakai jam ini."}>
              <Button
                variant="secondary"
                size="small"
                onPress={() => {
                  const [h, m] = time.split(":").map((x) => parseInt(x, 10));
                  setTimeEdit({ h, m });
                }}
                accessibilityLabel={`Ubah jam pengingat, sekarang ${time}`}
              >
                {time}
              </Button>
            </SettingRow>
          </SettingCard>
        </View>

        <View style={{ gap: theme.space[2] }}>
          <Text variant="label" color="text-muted">
            Sesi latihan
          </Text>
          <SettingCard>
            <SettingRow title="Timer istirahat otomatis" description="Mulai saat set dicentang. Tanpa suara dan getar.">
              <Toggle
                label="Timer istirahat otomatis"
                checked={autoRest}
                onChange={async (v) => {
                  setAutoRest(v);
                  await setSetting("auto_rest", v ? "1" : "0");
                }}
              />
            </SettingRow>
            <View style={{ paddingVertical: theme.space[3], gap: theme.space[2] }}>
              <Text variant="body-lg" style={{ fontFamily: "Montserrat_600SemiBold" }}>
                Durasi istirahat
              </Text>
              <SegmentedControl
                label="Durasi istirahat"
                value={restSeconds}
                onChange={async (v) => {
                  setRestSeconds(v);
                  await setSetting("rest_seconds", v);
                }}
                options={[
                  { value: "60", label: "60 dtk" },
                  { value: "90", label: "90 dtk" },
                  { value: "120", label: "120 dtk" },
                ]}
              />
            </View>
            <SettingRow title="Satuan" description={unit === "lb" ? "Data tetap dicatat dalam kg; tampilan lb belum tersedia." : "Semua beban dicatat dalam kg."}>
              <SegmentedControl
                label="Satuan"
                value={unit}
                onChange={async (v) => {
                  setUnit(v);
                  await setSetting("unit", v);
                }}
                options={[
                  { value: "kg", label: "kg" },
                  { value: "lb", label: "lb" },
                ]}
              />
            </SettingRow>
          </SettingCard>
        </View>

        <View style={{ gap: theme.space[2] }}>
          <Text variant="label" color="text-muted">
            Data
          </Text>
          <SettingCard>
            <SettingRow title="Ekspor data" description="Simpan atau kirim semua sesi dan template. Data hanya ada di ponsel ini.">
              {null}
            </SettingRow>
            <View style={{ flexDirection: "row", gap: theme.space[2], paddingVertical: theme.space[3] }}>
              <Button variant="secondary" size="small" icon="download" disabled={exporting !== null} onPress={() => doExport("csv")} style={{ flex: 1 }}>
                CSV
              </Button>
              <Button variant="secondary" size="small" icon="download" disabled={exporting !== null} onPress={() => doExport("json")} style={{ flex: 1 }}>
                JSON
              </Button>
            </View>
          </SettingCard>
        </View>
      </ScrollView>

      <Sheet visible={dayEdit !== null} title={dayEdit !== null ? DAY_LONG[dayEdit] : ""} onClose={() => setDayEdit(null)}>
        <Text variant="body" color="text-muted">
          Pilih template untuk hari ini, atau jadikan hari istirahat.
        </Text>
        <ChipWrap>
          {templates.map((t) => (
            <Chip key={t.id} selected={dayEdit !== null && t.dow === dayEdit} onPress={() => dayEdit !== null && assign(dayEdit, t.id)}>
              {t.name}
            </Chip>
          ))}
          <Chip selected={dayEdit !== null && !byDow(dayEdit)} onPress={() => dayEdit !== null && assign(dayEdit, null)}>
            Istirahat
          </Chip>
        </ChipWrap>
        <Text variant="caption" color="text-muted">
          Satu template hanya terjadwal satu hari; memilihnya memindahkan dari hari lain.
        </Text>
      </Sheet>

      <Sheet
        visible={timeEdit !== null}
        title="Jam pengingat"
        onClose={() => setTimeEdit(null)}
        footer={
          <Button variant="primary" size="md" full glow={false} onPress={() => timeEdit && saveTime(timeEdit.h, timeEdit.m)}>
            Simpan
          </Button>
        }
      >
        {timeEdit ? (
          <View style={{ flexDirection: "row", gap: theme.space[3] }}>
            <Stepper label="Jam" value={timeEdit.h} min={0} max={23} onChange={(h) => setTimeEdit({ ...timeEdit, h })} />
            <Stepper label="Menit" value={timeEdit.m} min={0} max={55} onChange={(m) => setTimeEdit({ ...timeEdit, m: m })} step={5} />
          </View>
        ) : null}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: theme.space[1], marginLeft: -theme.space[2] },
  iconBtn: { width: theme.size["tap-min"], height: theme.size["tap-min"], alignItems: "center", justifyContent: "center", transform: [{ rotate: "180deg" }] },
  card: { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, padding: theme.space[4], gap: theme.space[3] },
  schedRow: { flexDirection: "row", alignItems: "center", minHeight: 32 },
});
