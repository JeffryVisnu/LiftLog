import React from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { fmtNum } from "../lib/format";
import { Icon } from "./Icon";
import { Text } from "./Text";

export type RecapGroup = {
  name: string;
  exercises: { name: string; each?: boolean; kind?: "weight" | "time"; sets: { reps: number; weight: number; seconds?: number; pr?: boolean }[] }[];
};

/** Kelompok otot (jumlah set), gerakan, lalu set dengan reps dan beban. */
export function RecapTable({ groups }: { groups: RecapGroup[] }) {
  return (
    <View style={{ gap: theme.space[4] }}>
      {groups.map((g) => {
        const count = g.exercises.reduce((a, e) => a + e.sets.length, 0);
        return (
          <View key={g.name} style={styles.group}>
            <View style={styles.groupHead}>
              <Text variant="title-md">{g.name}</Text>
              <Text variant="body" color="text-muted">
                {count} set
              </Text>
            </View>
            {g.exercises.map((e, ei) => (
              <View key={ei} style={{ gap: theme.space[1] }}>
                <Text variant="body-lg" style={{ fontFamily: "Montserrat_700Bold" }}>
                  {e.name}
                  {e.each ? <Text variant="caption" color="text-muted">{"  kg each = per tangan"}</Text> : null}
                </Text>
                <View style={styles.headRow}>
                  <Text variant="label" color="text-muted" style={styles.colSet}>
                    Set
                  </Text>
                  <Text variant="label" color="text-muted" style={styles.colNum}>
                    {e.kind === "time" ? "Detik" : "Reps"}
                  </Text>
                  <Text variant="label" color="text-muted" style={styles.colNum}>
                    {e.kind === "time" ? "" : "Beban kg"}
                  </Text>
                </View>
                {e.sets.map((s, si) => (
                  <View key={si} style={styles.row} accessible accessibilityLabel={`Set ${si + 1}, ${s.reps} reps, ${fmtNum(s.weight)} kg${s.pr ? ", rekor pribadi" : ""}`}>
                    <View style={[styles.colSet, styles.setLabel]}>
                      {s.pr ? <Icon name="trophy" size={16} color={theme.colors.accent} /> : null}
                      <Text variant="body" color={s.pr ? "accent-text" : "text-muted"}>
                        Set {si + 1}
                      </Text>
                    </View>
                    <Text variant="num-md" style={styles.colNum}>
                      {e.kind === "time" ? s.seconds ?? 0 : s.reps}
                    </Text>
                    <Text variant="num-md" style={styles.colNum}>
                      {e.kind === "time" ? "" : fmtNum(s.weight)}
                    </Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, padding: theme.space[4], gap: theme.space[3] },
  groupHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  headRow: { flexDirection: "row", paddingBottom: 2, borderBottomWidth: 1, borderBottomColor: theme.colors.line },
  row: { flexDirection: "row", alignItems: "center", minHeight: 32 },
  colSet: { flex: 1.2 },
  setLabel: { flexDirection: "row", alignItems: "center", gap: theme.space[1] },
  colNum: { flex: 1, textAlign: "right" },
});
