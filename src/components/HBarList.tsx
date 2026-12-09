import React from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { Text } from "./Text";

type Item = { label: string; value: number; color: string; tag?: string };

/** Batang horizontal relatif terhadap nilai terbesar; persen tertulis di kanan. */
export function HBarList({ items }: { items: Item[] }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <View style={{ gap: theme.space[3] }}>
      {items.map((it, i) => (
        <View key={i} style={{ gap: theme.space[1] }} accessible accessibilityLabel={`${it.label} ${it.value} persen${it.tag ? ", " + it.tag : ""}`}>
          <View style={styles.top}>
            <Text variant="body-lg">{it.label}</Text>
            {it.tag ? (
              <Text variant="caption" color="text-muted">
                {it.tag}
              </Text>
            ) : null}
          </View>
          <View style={styles.barRow}>
            <View style={styles.track}>
              <View style={[styles.bar, { width: `${(it.value / max) * 100}%`, backgroundColor: it.color }]} />
            </View>
            <Text variant="num-md" style={styles.val}>
              {it.value}%
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "baseline", gap: theme.space[2] },
  barRow: { flexDirection: "row", alignItems: "center", gap: theme.space[3] },
  track: { flex: 1, height: 12 },
  bar: { height: 12, borderRadius: theme.radius.sm / 2 },
  val: { width: 56, textAlign: "right" },
});
