import React, { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, View, StyleSheet, type ScrollViewInstance } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "../../theme/theme";
import { Text } from "../../components/Text";
import { Panel } from "../../components/Panel";
import { Chip, ChipRow } from "../../components/Chip";
import { SegmentedControl } from "../../components/SegmentedControl";
import { LineChart } from "../../components/LineChart";
import { BarChart } from "../../components/BarChart";
import { HBarList } from "../../components/HBarList";
import { ConsistencyGrid } from "../../components/ConsistencyGrid";
import { PRBadge } from "../../components/PRBadge";
import { allSessions } from "../../db/sessions";
import { listTemplates } from "../../db/templates";
import { useData } from "../../lib/useData";
import { consistency, exerciseOptions, muscleShare, prList, progressSeries, rangeStart, weeklyVolume, type Range } from "../../lib/analysis";
import { addDays, startOfWeek } from "../../lib/dates";
import { fmtDate, fmtK, fmtNum } from "../../lib/format";
import { MUSCLE_COLOR, MUSCLE_LABEL } from "../../lib/types";

const RANGE_LABEL: Record<Range, string> = { "8w": "8 minggu terakhir", "3m": "3 bulan terakhir", "6m": "6 bulan terakhir" };

export default function Analisis() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ section?: string }>();
  const { data } = useData(async () => ({ all: await allSessions(), templates: await listTemplates() }));
  const [range, setRange] = useState<Range>("8w");
  const [exercise, setExercise] = useState<string | null>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [prY, setPrY] = useState<number | null>(null);

  const now = useMemo(() => new Date(), [data]);

  const inRange = useMemo(() => {
    if (!data) return null;
    const from = rangeStart(range, now).getTime();
    const end = addDays(startOfWeek(now), 7).getTime();
    const sessions = data.all.sessions.filter((s) => s.started_at >= from && s.started_at < end);
    const ids = new Set(sessions.map((s) => s.id));
    return { sessions, sets: data.all.sets.filter((s) => ids.has(s.session_id)) };
  }, [data, range, now]);

  const options = useMemo(() => (inRange ? exerciseOptions(inRange) : []), [inRange]);
  const prs = useMemo(() => (data ? prList(data.all) : []), [data]);

  useEffect(() => {
    if (!options.length) return;
    if (!exercise || !options.includes(exercise)) {
      const fromPr = prs.find((p) => options.includes(p.exercise_name));
      setExercise(fromPr?.exercise_name ?? options[0]);
    }
  }, [options, prs, exercise]);

  useEffect(() => {
    if (params.section === "pr" && prY !== null) scrollRef.current?.scrollTo({ y: prY - theme.space[4], animated: true });
  }, [params.section, prY]);

  const series = useMemo(() => (inRange && exercise ? progressSeries(inRange, exercise) : null), [inRange, exercise]);
  const weeks = useMemo(() => (inRange ? weeklyVolume(inRange, range, now) : []), [inRange, range, now]);
  const share = useMemo(() => (inRange ? muscleShare(inRange) : []), [inRange]);
  const grid = useMemo(
    () => (data ? consistency(data.all, data.templates.filter((t) => t.dow !== null).map((t) => t.dow as number), now) : []),
    [data, now],
  );

  const maxBar = weeks.find((w) => w.tone === "max");
  const minBar = weeks.find((w) => w.tone === "min");
  const prPoint = series && series.points.length ? series.points.reduce((a, p, i, arr) => (p.y >= arr[a].y ? i : a), 0) : undefined;

  return (
    <ScrollView
      ref={scrollRef}
      style={{ flex: 1, backgroundColor: theme.colors.bg }}
      contentContainerStyle={{ paddingTop: insets.top + theme.space[4], paddingHorizontal: theme.space[4], paddingBottom: theme.space[10], gap: theme.space[5] }}
    >
      <Text variant="title-xl" accessibilityRole="header">
        Analisis
      </Text>
      <SegmentedControl
        label="Rentang waktu"
        value={range}
        onChange={setRange}
        options={[
          { value: "8w", label: "8 mgg" },
          { value: "3m", label: "3 bln" },
          { value: "6m", label: "6 bln" },
        ]}
      />

      <Panel
        title="Progres beban"
        subtitle={`Beban teratas per sesi, ${RANGE_LABEL[range]}`}
        legend={[
          { label: "Beban teratas", color: theme.colors["chart-1"], shape: "dot" },
          { label: "PR", color: theme.colors.accent, shape: "dot" },
          { label: "Awal (terendah)", color: theme.colors["chart-2"], shape: "ring" },
        ]}
      >
        <ChipRow>
          {options.map((o) => (
            <Chip key={o} size="small" selected={o === exercise} onPress={() => setExercise(o)}>
              {o}
            </Chip>
          ))}
        </ChipRow>
        {series && series.points.length > 0 ? (
          <>
            <LineChart
              data={series.points}
              prIndex={prPoint}
              label={`Progres ${exercise}: ${series.points.map((p) => `${p.x} ${fmtNum(p.y)} kg`).join(", ")}`}
            />
            {series.best ? (
              <View style={styles.oneRm}>
                <Text variant="body" color="text-muted">
                  Est. 1RM terbaik
                </Text>
                <Text variant="num-md">{fmtNum(series.best.e1rm)} kg</Text>
                <Text variant="caption" color="text-muted">
                  {fmtNum(series.best.weight)}{series.best.each ? " each" : ""} × {series.best.reps} · {fmtDate(new Date(series.best.t))}
                </Text>
              </View>
            ) : null}
          </>
        ) : (
          <Empty />
        )}
      </Panel>

      <Panel
        title="Volume per minggu"
        subtitle={`kg, ${RANGE_LABEL[range]}${maxBar ? ` · Tertinggi ${fmtK(maxBar.value)} (${maxBar.label})` : ""}${minBar ? ` · Terendah ${fmtK(minBar.value)} (${minBar.label})` : ""}`}
        legend={[
          { label: "Volume", color: theme.colors["chart-1"] },
          { label: "Tertinggi", color: theme.colors.accent },
          { label: "Terendah", color: theme.colors["chart-2"] },
          { label: "Minggu berjalan", color: theme.colors["chart-1"], shape: "dash" },
        ]}
      >
        {weeks.some((w) => w.value > 0) ? <BarChart data={weeks} label={`Volume per minggu: ${weeks.map((w) => `${w.label} ${fmtNum(w.value)} kg`).join(", ")}`} /> : <Empty />}
      </Panel>

      <Panel
        title="Volume per kelompok otot"
        subtitle={`Porsi volume, ${RANGE_LABEL[range]}`}
        legend={share.map((s) => ({ label: MUSCLE_LABEL[s.muscle], color: theme.colors[MUSCLE_COLOR[s.muscle]] }))}
      >
        {share.length ? (
          <HBarList
            items={share.map((s, i) => ({
              label: MUSCLE_LABEL[s.muscle],
              value: s.pct,
              color: theme.colors[MUSCLE_COLOR[s.muscle]],
              tag: share.length > 1 ? (i === 0 ? "Tertinggi" : i === share.length - 1 ? "Terendah" : undefined) : undefined,
            }))}
          />
        ) : (
          <Empty />
        )}
      </Panel>

      <Panel
        title="Konsistensi"
        subtitle="Enam minggu terakhir dan minggu ini"
        legend={[
          { label: "Selesai", color: theme.colors.primary },
          { label: "Dengan PR", color: theme.colors.accent },
          { label: "Hari ini", color: theme.colors.text, shape: "ring" },
          { label: "Terjadwal", color: theme.colors["line-strong"], shape: "dash" },
        ]}
      >
        <ConsistencyGrid weeks={grid} />
      </Panel>

      <View onLayout={(e) => setPrY(e.nativeEvent.layout.y)}>
        <Panel title="Daftar PR" subtitle="Sepanjang waktu, terbaru di atas">
          {prs.length === 0 ? <Empty text="Belum ada PR." /> : null}
          {prs.map((p, i) => (
            <View key={p.exercise_name} style={[styles.prRow, i > 0 && styles.sep]}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text variant="title-md">{p.exercise_name}</Text>
                <Text variant="body" color="text-muted">
                  Est. 1RM {fmtNum(p.e1rm)} kg · {fmtDate(new Date(p.t))}
                </Text>
              </View>
              <View style={{ alignItems: "flex-end", gap: theme.space[1] }}>
                <Text variant="num-md">
                  {fmtNum(p.weight)}
                  {p.each ? " each" : ""} × {p.reps}
                </Text>
                {i === 0 ? <PRBadge>PR</PRBadge> : null}
              </View>
            </View>
          ))}
        </Panel>
      </View>
    </ScrollView>
  );
}

function Empty({ text = "Belum ada data di rentang ini." }: { text?: string }) {
  return (
    <Text variant="body" color="text-muted" style={{ paddingVertical: theme.space[4] }}>
      {text}
    </Text>
  );
}

const styles = StyleSheet.create({
  oneRm: { flexDirection: "row", alignItems: "baseline", gap: theme.space[2], flexWrap: "wrap" },
  prRow: { flexDirection: "row", alignItems: "center", gap: theme.space[3], paddingVertical: theme.space[2] },
  sep: { borderTopWidth: 1, borderTopColor: theme.colors.line },
});
