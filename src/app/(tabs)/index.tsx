import React, { useEffect, useRef, useState } from "react";
import { Pressable, View, StyleSheet } from "react-native";
import { router } from "expo-router";
import { theme } from "../../theme/theme";
import { Screen } from "../../components/Screen";
import { Text } from "../../components/Text";
import { Icon } from "../../components/Icon";
import { Card } from "../../components/Card";
import { Button } from "../../components/Button";
import { StatTile } from "../../components/StatTile";
import { PRBadge } from "../../components/PRBadge";
import { WeekStrip, type WeekDay } from "../../components/WeekStrip";
import { loadHome, dayKey } from "../../db/home";
import { useData } from "../../lib/useData";
import { useSession } from "../../store/session";
import { addDays, startOfWeek } from "../../lib/dates";
import { DAY_LONG } from "../../lib/describe";
import { DAYS_SHORT, MONTHS_SHORT, fmtDate, fmtNum } from "../../lib/format";
import { estimate1RM } from "../../lib/calc";

export default function Beranda() {
  const { data } = useData(() => loadHome(new Date()));
  const active = useSession((s) => s.active);
  const hydrated = useSession((s) => s.hydrated);
  const start = useSession((s) => s.start);
  const [starting, setStarting] = useState(false);
  const resumed = useRef(false);

  // Sesi berjalan yang tersimpan: buka lagi otomatis sekali saat app dibuka.
  useEffect(() => {
    if (hydrated && active && !resumed.current) {
      resumed.current = true;
      router.push("/sesi");
    }
    if (hydrated) resumed.current = true;
  }, [hydrated, active]);

  const now = new Date();
  const title = `${DAY_LONG[now.getDay()]}, ${now.getDate()} ${MONTHS_SHORT[now.getMonth()]}`;

  const weekStart = startOfWeek(now);
  const scheduledDows = new Set((data?.templates ?? []).filter((t) => t.dow !== null).map((t) => t.dow));
  const days: WeekDay[] = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(weekStart, i);
    const isToday = d.toDateString() === now.toDateString();
    const done = data?.doneDays.has(dayKey(d.getTime()));
    return {
      dow: DAYS_SHORT[d.getDay()],
      date: d.getDate(),
      state: done ? "done" : isToday ? "today" : scheduledDows.has(d.getDay()) ? "scheduled" : "rest",
    };
  });

  const restDay = !!data && (!data.todayTemplate || data.todayDone);
  const card = data?.cardTemplate ?? null;

  const onStart = async () => {
    if (active) return router.push("/sesi");
    if (!card) return router.push("/template");
    setStarting(true);
    try {
      await start(card.id);
      router.push("/sesi");
    } finally {
      setStarting(false);
    }
  };

  const pr = data?.latestPR;

  return (
    <Screen>
      <View style={styles.header}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="body-lg" color="text-muted">
            {title}
          </Text>
          <Text variant="title-xl" accessibilityRole="header">
            Latihan Hari Ini
          </Text>
        </View>
        <Pressable onPress={() => router.push("/pengaturan")} accessibilityRole="button" accessibilityLabel="Pengaturan" style={styles.iconBtn}>
          <Icon name="settings" color={theme.colors.text} />
        </Pressable>
      </View>

      <WeekStrip days={days} />

      <Card style={{ gap: theme.space[3] }}>
        {active ? (
          <>
            <Text variant="label" color="primary">
              Sesi berjalan
            </Text>
            <Text variant="title-lg">{active.name}</Text>
            <Text variant="body" color="text-muted">
              {active.exercises.reduce((a, e) => a + e.sets.filter((s) => s.done).length, 0)} set sudah dicentang
            </Text>
            <Button variant="primary" size="lg" full icon="play" onPress={onStart}>
              Lanjutkan Latihan
            </Button>
          </>
        ) : card ? (
          <>
            {restDay ? (
              <Text variant="label" color="text-muted">
                {data?.todayDone ? "Sudah latihan hari ini" : "Hari istirahat"}
                {data?.nextTemplate ? ` · Berikutnya ${DAYS_SHORT[data.nextTemplate.dow]}` : ""}
              </Text>
            ) : null}
            <Text variant="title-lg">{card.name}</Text>
            <Text variant="body-lg" color="text-muted">
              {data?.cardExercises.length ?? 0} gerakan · ± {data?.estMinutes ?? 0} mnt
            </Text>
            <Text variant="body" color="text-muted" numberOfLines={2}>
              {data?.cardExercises
                .slice(0, 3)
                .map((e) => e.name)
                .join(", ")}
              {(data?.cardExercises.length ?? 0) > 3 ? ", …" : ""}
            </Text>
            <Button variant={restDay ? "secondary" : "primary"} size="lg" full icon="play" disabled={starting} onPress={onStart}>
              Mulai Latihan
            </Button>
          </>
        ) : data ? (
          <>
            <Text variant="title-lg">Belum ada template</Text>
            <Button variant="secondary" size="md" full onPress={() => router.push("/template")}>
              Buat Template
            </Button>
          </>
        ) : (
          <View style={{ height: 200 }} />
        )}
      </Card>

      <View style={{ gap: theme.space[3] }}>
        <Text variant="title-lg">Minggu ini</Text>
        <View style={{ flexDirection: "row", gap: theme.space[3] }}>
          <StatTile
            label="Sesi selesai"
            value={`${data?.weekDone ?? 0}/${data?.weekScheduled ?? 0}`}
            progress={data && data.weekScheduled ? data.weekDone / data.weekScheduled : 0}
          />
          <StatTile label="Total volume" value={fmtNum(data?.weekVolume ?? 0, 0)} unit="kg" />
        </View>
      </View>

      {pr ? (
        <View style={{ gap: theme.space[3] }}>
          <Text variant="title-lg">PR terbaru</Text>
          <Pressable
            onPress={() => router.push("/analisis?section=pr")}
            accessibilityRole="button"
            accessibilityLabel={`PR terbaru ${pr.exercise_name}, buka daftar PR`}
            android_ripple={{ color: theme.colors["primary-muted"] }}
            style={styles.prCard}
          >
            <View style={{ flex: 1, gap: theme.space[2] }}>
              <PRBadge />
              <Text variant="title-md">{pr.exercise_name}</Text>
              <Text variant="num-md">
                {fmtNum(pr.weight)} kg{pr.each ? " each" : ""} × {pr.reps}
              </Text>
              <Text variant="body" color="text-muted">
                Est. 1RM {fmtNum(estimate1RM(pr.weight, pr.reps))} kg · {fmtDate(new Date(pr.started_at))}
              </Text>
            </View>
            <Icon name="chevron-right" color={theme.colors["text-muted"]} />
          </Pressable>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: "row", alignItems: "center", gap: theme.space[3] },
  iconBtn: { width: theme.size["tap-min"], height: theme.size["tap-min"], alignItems: "center", justifyContent: "center", marginRight: -theme.space[2] },
  prCard: { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, padding: theme.space[4], flexDirection: "row", alignItems: "center", gap: theme.space[3], overflow: "hidden" },
});
