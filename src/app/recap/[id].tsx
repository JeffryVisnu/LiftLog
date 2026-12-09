import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, Share, View, StyleSheet } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme, shadow } from "../../theme/theme";
import { Text } from "../../components/Text";
import { Icon } from "../../components/Icon";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { StatTile } from "../../components/StatTile";
import { PRBadge } from "../../components/PRBadge";
import { MuscleMap } from "../../components/MuscleMap";
import { RecapTable, type RecapGroup } from "../../components/RecapTable";
import { getSession } from "../../db/sessions";
import { estimate1RM } from "../../lib/calc";
import { sessionVolume, groupByExercise } from "../../lib/summary";
import { fmtClock, fmtDate, fmtDow, fmtHMS, fmtKg, fmtNum } from "../../lib/format";
import { MUSCLE_LABEL, type Muscle, type Session, type SessionSet } from "../../lib/types";

const DOCK_H = theme.size["tap-primary"] + theme.space[4] * 2;

export default function RecapScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const [data, setData] = useState<{ session: Session; sets: SessionSet[] } | null>(null);

  useEffect(() => {
    getSession(Number(id)).then(setData);
  }, [id]);

  if (!data) return <View style={{ flex: 1, backgroundColor: theme.colors.bg }} />;
  const { session, sets } = data;
  const start = new Date(session.started_at);
  const exercises = groupByExercise(sets);
  const totalReps = sets.reduce((a, s) => a + (s.kind === "time" ? 0 : s.reps), 0);
  const volume = sessionVolume(sets);
  const prSets = sets.filter((s) => s.is_pr);

  const perMuscle: Partial<Record<Muscle, number>> = {};
  sets.forEach((s) => (perMuscle[s.muscle] = (perMuscle[s.muscle] ?? 0) + 1));

  // RecapTable: kelompok otot dalam urutan kemunculan pertama
  const groups: RecapGroup[] = [];
  for (const ex of exercises) {
    const m = ex.sets[0].muscle;
    let g = groups.find((x) => x.name === MUSCLE_LABEL[m]);
    if (!g) groups.push((g = { name: MUSCLE_LABEL[m], exercises: [] }));
    g.exercises.push({
      name: ex.name,
      each: !!ex.sets[0].each,
      kind: ex.sets[0].kind,
      sets: ex.sets.map((s) => ({ reps: s.reps, weight: s.weight, seconds: s.seconds, pr: !!s.is_pr })),
    });
  }

  const goHome = () => {
    router.dismissTo("/");
  };
  const close = () => (router.canGoBack() ? router.back() : goHome());

  const share = () => {
    const lines = [
      `${session.name} · ${fmtDow(start)}, ${fmtDate(start)}`,
      `${sets.length} set · ${fmtHMS(session.duration_sec)} · ${fmtKg(volume, 0)}`,
      ...prSets.map((p) => `PR ${p.exercise_name} ${fmtNum(p.weight)} kg × ${p.reps}`),
      "",
      ...exercises.map((e) => `${e.name}: ${e.sets.map((s) => (s.kind === "time" ? `${s.seconds} dtk` : `${s.reps} × ${fmtNum(s.weight)}`)).join(", ")}`),
    ];
    Share.share({ message: lines.join("\n") }).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + theme.space[2], paddingHorizontal: theme.space[4], paddingBottom: DOCK_H + insets.bottom + theme.space[10], gap: theme.space[5] }}>
        <View style={styles.topBar}>
          <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Tutup" style={styles.iconBtn}>
            <Icon name="close" color={theme.colors.text} />
          </Pressable>
          <Pressable onPress={share} accessibilityRole="button" accessibilityLabel="Bagikan ringkasan" style={styles.iconBtn}>
            <Icon name="share" color={theme.colors.text} />
          </Pressable>
        </View>

        <View style={{ gap: theme.space[1] }}>
          <Text variant="label" color="primary">
            Sesi selesai
          </Text>
          <Text variant="title-xl" accessibilityRole="header">
            {session.name}
          </Text>
          <Text variant="body-lg" color="text-muted">
            {fmtDow(start)}, {fmtDate(start)} {start.getFullYear()} · mulai {fmtClock(start)}
          </Text>
        </View>

        <Card>
          <MuscleMap sets={perMuscle} />
        </Card>

        <View style={styles.grid}>
          <View style={styles.gridRow}>
            <StatTile compact label="Set" value={String(sets.length)} />
            <StatTile compact label="Durasi" value={fmtHMS(session.duration_sec)} />
          </View>
          <View style={styles.gridRow}>
            <StatTile compact label="Total reps" value={fmtNum(totalReps)} />
            <StatTile compact label="Total volume" value={fmtNum(volume, 0)} unit="kg" />
          </View>
          <View style={styles.gridRow}>
            <StatTile compact label="Gerakan" value={String(exercises.length)} />
            <StatTile compact label="PR baru" value={String(prSets.length)} />
          </View>
        </View>

        {prSets.length > 0 ? (
          <Card>
            <PRBadge />
            {prSets.map((p) => (
              <View key={p.id} style={{ gap: 2 }}>
                <Text variant="title-md">{p.exercise_name}</Text>
                <Text variant="num-md">
                  {fmtNum(p.weight)} kg{p.each ? " each" : ""} × {p.reps}
                </Text>
                <Text variant="body" color="accent-text">
                  Est. 1RM {fmtNum(estimate1RM(p.weight, p.reps))} kg
                </Text>
              </View>
            ))}
          </Card>
        ) : null}

        <View style={{ gap: theme.space[3] }}>
          <Text variant="title-lg">Rincian</Text>
          <RecapTable groups={groups} />
        </View>
      </ScrollView>

      <View style={[styles.dock, { paddingBottom: insets.bottom + theme.space[4] }]}>
        <Button variant="primary" size="lg" full onPress={goHome}>
          Kembali ke Beranda
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: "row", justifyContent: "space-between", marginHorizontal: -theme.space[2] },
  iconBtn: { width: theme.size["tap-min"], height: theme.size["tap-min"], alignItems: "center", justifyContent: "center" },
  grid: { gap: theme.space[2] },
  gridRow: { flexDirection: "row", gap: theme.space[2] },
  dock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.card,
    paddingHorizontal: theme.space[4],
    paddingTop: theme.space[4],
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    ...shadow.sheet,
  },
});
