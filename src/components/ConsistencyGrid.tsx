import React from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { Icon } from "./Icon";
import { Text } from "./Text";

/** 0 tidak latihan, 1 selesai, 2 PR, 3 hari ini, 4 terjadwal */
export type DayCode = 0 | 1 | 2 | 3 | 4;
const DOW = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
const STATUS = ["tidak latihan", "sesi selesai", "sesi dengan PR", "hari ini", "terjadwal"];

export function ConsistencyGrid({ weeks }: { weeks: { label: string; days: DayCode[] }[] }) {
  return (
    <View style={{ gap: theme.space[1] + 2 }}>
      <View style={styles.row}>
        <View style={styles.weekLabel} />
        {DOW.map((d) => (
          <Text key={d} variant="caption" color="text-muted" style={styles.head}>
            {d}
          </Text>
        ))}
      </View>
      {weeks.map((w) => (
        <View key={w.label} style={styles.row}>
          <Text variant="caption" color="text-muted" style={styles.weekLabel}>
            {w.label}
          </Text>
          {w.days.map((c, i) => (
            <View key={i} style={styles.cellWrap} accessible accessibilityLabel={`Minggu ${w.label}, ${DOW[i]}, ${STATUS[c]}`}>
              <View
                style={[
                  styles.cell,
                  c === 0 && { backgroundColor: theme.colors["card-raised"] },
                  c === 1 && { backgroundColor: theme.colors.primary },
                  c === 2 && { backgroundColor: theme.colors.accent },
                  c === 3 && { borderWidth: 2, borderColor: theme.colors.text },
                  c === 4 && { borderWidth: 1.5, borderStyle: "dashed", borderColor: theme.colors["line-strong"] },
                ]}
              >
                {c === 1 ? <Icon name="check" size={16} strokeWidth={3} color={theme.colors["on-primary"]} /> : null}
                {c === 2 ? <Icon name="trophy" size={16} color={theme.colors["on-primary"]} /> : null}
              </View>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: theme.space[1] },
  weekLabel: { width: 48 },
  head: { flex: 1, textAlign: "center" },
  cellWrap: { flex: 1, aspectRatio: 1, maxHeight: 40 },
  cell: { flex: 1, borderRadius: theme.radius.sm, alignItems: "center", justifyContent: "center" },
});
