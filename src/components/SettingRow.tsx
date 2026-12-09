import React from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { Text } from "./Text";

/** Judul dan deskripsi di kiri, satu kontrol di kanan. Min 64px. */
export function SettingRow({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="body-lg" style={{ fontFamily: "Montserrat_600SemiBold" }}>
          {title}
        </Text>
        {description ? (
          <Text variant="body" color="text-muted">
            {description}
          </Text>
        ) : null}
      </View>
      {children}
    </View>
  );
}

/** Kartu pengaturan: pemisah `line` otomatis di antara baris. */
export function SettingCard({ children }: { children: React.ReactNode }) {
  const items = React.Children.toArray(children).filter(Boolean);
  return (
    <View style={styles.card}>
      {items.map((c, i) => (
        <View key={i} style={i > 0 && styles.sep}>
          {c}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: theme.space[3], paddingVertical: theme.space[2] },
  card: { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, paddingHorizontal: theme.space[4], paddingVertical: theme.space[1] },
  sep: { borderTopWidth: 1, borderTopColor: theme.colors.line },
});
