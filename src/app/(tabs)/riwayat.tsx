import React, { useMemo, useState } from "react";
import { View } from "react-native";
import { router } from "expo-router";
import { theme } from "../../theme/theme";
import { Screen } from "../../components/Screen";
import { Text } from "../../components/Text";
import { Button } from "../../components/Button";
import { SessionItem, DetailStack } from "../../components/SessionItem";
import { allSessions } from "../../db/sessions";
import { useData } from "../../lib/useData";
import { groupByExercise, sessionVolume, setsInline } from "../../lib/summary";
import { fmtDow, fmtMinutes, fmtMonthYear, fmtNum } from "../../lib/format";
import type { SessionSet } from "../../lib/types";

export default function Riwayat() {
  const { data } = useData(allSessions);
  const [openId, setOpenId] = useState<number | null>(null);

  const months = useMemo(() => {
    if (!data) return [];
    const setsBy = new Map<number, SessionSet[]>();
    data.sets.forEach((s) => {
      if (!setsBy.has(s.session_id)) setsBy.set(s.session_id, []);
      setsBy.get(s.session_id)!.push(s);
    });
    const out: { label: string; items: { id: number; start: Date; name: string; meta: string; pr: boolean; sets: SessionSet[] }[] }[] = [];
    for (const s of data.sessions) {
      const start = new Date(s.started_at);
      const label = fmtMonthYear(start);
      const sets = setsBy.get(s.id) ?? [];
      const exCount = new Set(sets.map((x) => x.exercise_name)).size;
      const meta = `${exCount} gerakan · ${sets.length} set · ${fmtNum(sessionVolume(sets), 0)} kg · ${fmtMinutes(s.duration_sec)}`;
      let m = out.find((x) => x.label === label);
      if (!m) out.push((m = { label, items: [] }));
      m.items.push({ id: s.id, start, name: s.name, meta, pr: sets.some((x) => x.is_pr), sets });
    }
    return out;
  }, [data]);

  return (
    <Screen>
      <Text variant="title-xl" accessibilityRole="header">
        Riwayat
      </Text>
      {data && months.length === 0 ? (
        <Text variant="body-lg" color="text-muted">
          Belum ada sesi. Mulai latihan dari Beranda.
        </Text>
      ) : null}
      {months.map((m) => (
        <View key={m.label} style={{ gap: theme.space[2] }}>
          <Text variant="label" color="text-muted">
            {m.label}
          </Text>
          {m.items.map((it) => {
            const exercises = groupByExercise(it.sets);
            const hasEach = it.sets.some((s) => s.each);
            return (
              <SessionItem
                key={it.id}
                dow={fmtDow(it.start)}
                day={it.start.getDate()}
                title={it.name}
                meta={it.meta}
                pr={it.pr}
                open={openId === it.id}
                onToggle={() => setOpenId((cur) => (cur === it.id ? null : it.id))}
              >
                <Text variant="caption" color="text-muted">
                  {hasEach ? "Beban × reps, kg, each = per tangan" : "Beban × reps, kg"}
                </Text>
                {exercises.map((e) => (
                  <DetailStack key={e.name} name={`${e.name}${e.sets[0].each ? " (each)" : ""}`} sets={setsInline(e.sets)} pr={e.sets.some((s) => s.is_pr)} />
                ))}
                <Button variant="secondary" size="small" full onPress={() => router.push(`/recap/${it.id}`)}>
                  Lihat Recap
                </Button>
              </SessionItem>
            );
          })}
        </View>
      ))}
    </Screen>
  );
}
