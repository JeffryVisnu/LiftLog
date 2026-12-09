import React from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { Text } from "./Text";

type Props = { label: string; value: string; unit?: string; progress?: number; hint?: string; compact?: boolean };

/** Label kapital, satu angka besar, satuan opsional, progres hanya untuk hitungan terhadap target. */
export function StatTile({ label, value, unit, progress, hint, compact }: Props) {
  return (
    <View style={styles.tile} accessible accessibilityLabel={`${label} ${value}${unit ? " " + unit : ""}`}>
      <Text variant="label" color="text-muted" numberOfLines={1}>
        {label}
      </Text>
      <View style={styles.valueRow}>
        <Text variant={compact ? "num-lg" : "num-xl"} numberOfLines={1} adjustsFontSizeToFit>
          {value}
        </Text>
        {unit ? (
          <Text variant="body-lg" color="text-muted">
            {unit}
          </Text>
        ) : null}
      </View>
      {progress !== undefined ? (
        <View style={styles.track}>
          <View style={[styles.fill, { width: `${Math.max(0, Math.min(1, progress)) * 100}%` }]} />
        </View>
      ) : null}
      {hint ? (
        <Text variant="caption" color="text-muted">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { flex: 1, backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, padding: theme.space[4], gap: theme.space[2] },
  valueRow: { flexDirection: "row", alignItems: "baseline", gap: theme.space[1] },
  track: { height: 6, borderRadius: theme.radius.pill, backgroundColor: theme.colors["card-raised"], overflow: "hidden" },
  fill: { height: "100%", backgroundColor: theme.colors.primary, borderRadius: theme.radius.pill },
});
