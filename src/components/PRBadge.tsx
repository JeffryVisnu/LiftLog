import React from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { Icon } from "./Icon";
import { Text } from "./Text";

/** Lencana PR: latar accent-muted, teks accent-text, ikon accent. */
export function PRBadge({ children = "PR Baru" }: { children?: string }) {
  return (
    <View style={styles.badge} accessible accessibilityLabel={children === "PR" ? "Rekor pribadi" : children}>
      <Icon name="trophy" size={14} color={theme.colors.accent} />
      <Text variant="label" color="accent-text" style={{ textTransform: "none" }}>
        {children}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[1],
    backgroundColor: theme.colors["accent-muted"],
    borderRadius: theme.radius.pill,
    paddingHorizontal: theme.space[2] + 2,
    paddingVertical: theme.space[1],
    alignSelf: "flex-start",
  },
});
