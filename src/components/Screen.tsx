import React from "react";
import { ScrollView, View, StyleSheet, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "../theme/theme";

/** Latar `bg`, margin kiri-kanan space-4, ruang bawah space-10. */
export function Screen({ children, scroll = true, style }: { children: React.ReactNode; scroll?: boolean; style?: ViewStyle }) {
  const insets = useSafeAreaInsets();
  const pad = { paddingTop: insets.top + theme.space[4] };
  if (!scroll) return <View style={[styles.root, pad, styles.gutter, style]}>{children}</View>;
  return (
    <ScrollView style={styles.root} contentContainerStyle={[pad, styles.gutter, { paddingBottom: theme.space[10], gap: theme.space[5] }, style]}>
      {children}
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.bg },
  gutter: { paddingHorizontal: theme.space[4] },
});
