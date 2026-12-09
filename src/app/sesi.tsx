import React, { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View, StyleSheet } from "react-native";
import { router } from "expo-router";
import { useKeepAwake } from "expo-keep-awake";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme, shadow } from "../theme/theme";
import { Text } from "../components/Text";
import { Icon } from "../components/Icon";
import { Button } from "../components/Button";
import { ExerciseCard } from "../components/ExerciseCard";
import { RestTimer } from "../components/RestTimer";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { AddExerciseSheet } from "../features/template/AddExerciseSheet";
import { useSession, setIsValid } from "../store/session";
import { useSnackbar, showUndo } from "../store/snackbar";
import { bumpData } from "../store/dataVersion";
import { getSetting } from "../db";
import { useNow } from "../lib/useNow";
import { fmtHMS, fmtMS } from "../lib/format";

const DOCK_H = theme.size["tap-primary"] + theme.space[4] * 2;

export default function SesiScreen() {
  useKeepAwake();
  const insets = useSafeAreaInsets();
  const s = useSession();
  const active = s.active;
  const now = useNow(1000);

  const [timerOpen, setTimerOpen] = useState(false);
  const [restSignal, setRestSignal] = useState(0);
  const [autoRest, setAutoRest] = useState(false);
  const [restSeconds, setRestSeconds] = useState(90);
  const [confirm, setConfirm] = useState<null | "close" | "finish">(null);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSetting("auto_rest", "0").then((v) => setAutoRest(v === "1"));
    getSetting("rest_seconds", "90").then((v) => setRestSeconds(parseInt(v, 10) || 90));
  }, []);

  if (!active) return <View style={{ flex: 1, backgroundColor: theme.colors.bg }} />;

  const elapsed = (now - active.startedAt) / 1000;
  const doneExercises = active.exercises.filter((e) => e.sets.length > 0 && e.sets.every((x) => x.done)).length;
  const doneSets = active.exercises.reduce((a, e) => a + e.sets.filter((x) => x.done).length, 0);
  const openSets = active.exercises.reduce((a, e) => a + e.sets.filter((x) => !x.done).length, 0);

  const onToggle = (ei: number, si: number) => {
    const ex = active.exercises[ei];
    const set = ex.sets[si];
    if (!set.done && !setIsValid(ex.kind, set)) {
      useSnackbar.getState().show(ex.kind === "time" ? "Isi detik dulu." : "Isi reps dulu.", { bottom: DOCK_H });
      return;
    }
    const nowDone = s.toggleSet(ei, si);
    if (nowDone) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      if (autoRest) {
        setTimerOpen(true);
        setRestSignal((n) => n + 1);
      }
    }
  };

  const onRemoveSet = (ei: number, si: number) => {
    const removed = s.removeSet(ei, si);
    if (removed) showUndo(`Set ${si + 1} dihapus`, () => s.insertSet(ei, si, removed), DOCK_H);
  };

  const doFinish = async () => {
    setConfirm(null);
    setSaving(true);
    try {
      const id = await s.finish();
      bumpData();
      router.replace(`/recap/${id}?fresh=1`);
    } finally {
      setSaving(false);
    }
  };

  const doDiscard = () => {
    setConfirm(null);
    const snap = s.discard();
    router.back();
    if (snap)
      showUndo("Sesi diakhiri tanpa menyimpan", () => {
        s.restore(snap);
        router.push("/sesi");
      }, theme.size["nav-height"]);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: theme.colors.bg }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[styles.header, { paddingTop: insets.top + theme.space[2] }]}>
        <View style={styles.headRow}>
          <Pressable onPress={() => setConfirm("close")} accessibilityRole="button" accessibilityLabel="Tutup sesi" style={styles.iconBtn}>
            <Icon name="close" color={theme.colors.text} />
          </Pressable>
          <Text variant="title-lg" numberOfLines={1} style={{ flex: 1, textAlign: "center" }}>
            {active.name}
          </Text>
          <Pressable
            onPress={() => setTimerOpen((v) => !v)}
            accessibilityRole="button"
            accessibilityLabel={timerOpen ? "Sembunyikan timer istirahat" : "Buka timer istirahat"}
            accessibilityState={{ expanded: timerOpen }}
            style={[styles.iconBtn, timerOpen && { backgroundColor: theme.colors["primary-muted"] }]}
          >
            <Icon name="timer" color={timerOpen ? theme.colors.primary : theme.colors.text} />
          </Pressable>
        </View>
        <View style={styles.statRow}>
          <Text variant="num-xl" accessibilityLabel={`Waktu berjalan ${fmtHMS(elapsed)}`}>
            {elapsed >= 3600 ? fmtHMS(elapsed) : fmtMS(elapsed)}
          </Text>
          <View style={{ alignItems: "flex-end" }}>
            <Text variant="num-md">
              {doneExercises}/{active.exercises.length}
            </Text>
            <Text variant="caption" color="text-muted">
              gerakan
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: theme.space[4], paddingTop: theme.space[2], paddingBottom: DOCK_H + insets.bottom + theme.space[10], gap: theme.space[3] }}
      >
        {timerOpen ? <RestTimer defaultSeconds={restSeconds} startSignal={restSignal} onClose={() => setTimerOpen(false)} /> : null}
        {active.exercises.map((ex, ei) => (
          <ExerciseCard
            key={`${ex.name}-${ei}`}
            name={ex.name}
            kind={ex.kind}
            previous={ex.previous}
            sets={ex.sets}
            each={ex.each}
            eachable={ex.eachable}
            open={active.openIndex === ei}
            onToggleOpen={() => s.setOpen(ei)}
            onToggleEach={() => s.toggleEach(ei)}
            onChangeSet={(si, p) => s.changeSet(ei, si, p)}
            onToggleSet={(si) => onToggle(ei, si)}
            onAddSet={() => s.addSet(ei)}
            onRemoveSet={(si) => onRemoveSet(ei, si)}
          />
        ))}
        <Button variant="ghost" icon="plus" full onPress={() => setAdding(true)}>
          Tambah Gerakan
        </Button>
        <Text variant="caption" color="text-muted" style={{ textAlign: "center" }}>
          Tahan nomor set untuk menghapusnya.
        </Text>
      </ScrollView>

      <View style={[styles.dock, { paddingBottom: insets.bottom + theme.space[4] }]}>
        {doneSets === 0 ? (
          <Text variant="caption" color="text-muted" style={{ textAlign: "center" }}>
            Centang minimal satu set untuk menyimpan.
          </Text>
        ) : null}
        <Button variant="primary" size="lg" full icon="check" disabled={doneSets === 0 || saving} onPress={() => (openSets > 0 ? setConfirm("finish") : doFinish())}>
          Selesai
        </Button>
      </View>

      <ConfirmDialog
        visible={confirm === "finish"}
        title={`${openSets} set belum dicentang. Tetap selesai?`}
        message="Set yang belum dicentang tidak dihitung."
        cancelLabel="Kembali"
        confirmLabel="Selesai"
        onCancel={() => setConfirm(null)}
        onConfirm={doFinish}
      />
      <ConfirmDialog
        visible={confirm === "close"}
        title="Akhiri tanpa menyimpan?"
        message="Semua set di sesi ini tidak disimpan."
        cancelLabel="Lanjut Latihan"
        confirmLabel="Akhiri"
        confirmVariant="danger"
        onCancel={() => setConfirm(null)}
        onConfirm={doDiscard}
      />
      <AddExerciseSheet
        visible={adding}
        exclude={active.exercises.map((e) => e.name)}
        onClose={() => setAdding(false)}
        onPick={async (e) => {
          setAdding(false);
          await s.addExercise({
            name: e.name,
            muscle: e.muscle,
            kind: e.kind,
            eachable: !!e.eachable,
            each: !!e.each,
            defaultSets: e.default_sets,
            defaultSeconds: e.default_seconds,
          });
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: theme.space[4], paddingBottom: theme.space[3], gap: theme.space[1], backgroundColor: theme.colors.bg },
  headRow: { flexDirection: "row", alignItems: "center", gap: theme.space[2] },
  iconBtn: { width: theme.size["tap-min"], height: theme.size["tap-min"], borderRadius: theme.radius.pill, alignItems: "center", justifyContent: "center" },
  statRow: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", paddingHorizontal: theme.space[1] },
  dock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.card,
    paddingHorizontal: theme.space[4],
    paddingTop: theme.space[4],
    gap: theme.space[2],
    borderTopLeftRadius: theme.radius.lg,
    borderTopRightRadius: theme.radius.lg,
    ...shadow.sheet,
  },
});
