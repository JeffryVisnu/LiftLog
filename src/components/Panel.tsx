import React from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { ChartLegend, type LegendItem } from "./ChartLegend";
import { Text } from "./Text";

type Props = { title: string; subtitle?: string; action?: React.ReactNode; legend?: LegendItem[]; children: React.ReactNode };

/** Satu panel, satu pertanyaan. Legend di bawah grafik. */
export function Panel({ title, subtitle, action, legend, children }: Props) {
  return (
    <View style={styles.panel}>
      <View style={styles.head}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="title-md" accessibilityRole="header">
            {title}
          </Text>
          {subtitle ? (
            <Text variant="body" color="text-muted">
              {subtitle}
            </Text>
          ) : null}
        </View>
        {action}
      </View>
      {children}
      {legend && legend.length ? <ChartLegend items={legend} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, padding: theme.space[4], gap: theme.space[3] },
  head: { flexDirection: "row", alignItems: "flex-start", gap: theme.space[3] },
});
