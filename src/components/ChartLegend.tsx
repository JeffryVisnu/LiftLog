import React from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { Text } from "./Text";

export type LegendItem = { label: string; color: string; shape?: "box" | "ring" | "dash" | "dot" };

/** Warna selalu disertai teks; bentuk membedakan status. */
export function ChartLegend({ items }: { items: LegendItem[] }) {
  return (
    <View style={styles.wrap}>
      {items.map((it, i) => (
        <View key={i} style={styles.item}>
          <View
            style={[
              styles.mark,
              (it.shape ?? "box") === "box" && { backgroundColor: it.color },
              it.shape === "dot" && { backgroundColor: it.color, borderRadius: theme.radius.pill },
              it.shape === "ring" && { borderWidth: 2, borderColor: it.color, borderRadius: theme.radius.pill },
              it.shape === "dash" && { borderWidth: 1.5, borderStyle: "dashed", borderColor: it.color },
            ]}
          />
          <Text variant="caption" color="text-muted">
            {it.label}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", flexWrap: "wrap", columnGap: theme.space[4], rowGap: theme.space[2] },
  item: { flexDirection: "row", alignItems: "center", gap: theme.space[1] + 2 },
  mark: { width: 12, height: 12, borderRadius: 3 },
});
