import React from "react";
import { Pressable, StyleSheet, ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { theme } from "../theme/theme";
import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";

type Props = {
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  size?: "md" | "small";
  title?: string;
  children: string;
  style?: StyleProp<ViewStyle>;
};

/** Pil 48px. Terpilih: fill primary-muted, border primary. */
export function Chip({ selected, onPress, icon, size = "md", title, children, style }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      accessibilityLabel={title ?? children}
      onPress={onPress}
      android_ripple={{ color: theme.colors["primary-muted"], borderless: false }}
      style={[styles.chip, size === "small" && styles.small, selected && styles.selected, style]}
    >
      {icon ? <Icon name={icon} size={20} color={selected ? theme.colors.text : theme.colors["text-muted"]} /> : null}
      <Text variant="body-lg" color={selected ? "text" : "text-muted"} style={selected && { fontFamily: "Montserrat_700Bold" }} numberOfLines={1}>
        {children}
      </Text>
    </Pressable>
  );
}

/** Deretan chip panjang digulir horizontal, tidak dibungkus. */
export function ChipRow({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -theme.space[4] }} contentContainerStyle={[{ paddingHorizontal: theme.space[4], gap: theme.space[2] }, style]}>
      {children}
    </ScrollView>
  );
}

export function ChipWrap({ children }: { children: React.ReactNode }) {
  return <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.space[2] }}>{children}</View>;
}

const styles = StyleSheet.create({
  chip: {
    height: theme.size["tap-min"],
    minWidth: theme.size["tap-min"],
    paddingHorizontal: theme.space[4],
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors["line-strong"],
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space[2],
    overflow: "hidden",
  },
  small: { paddingHorizontal: theme.space[3] },
  selected: { backgroundColor: theme.colors["primary-muted"], borderColor: theme.colors.primary },
});
