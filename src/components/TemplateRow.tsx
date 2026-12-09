import React from "react";
import { Pressable, View, StyleSheet } from "react-native";
import { theme, shadow } from "../theme/theme";
import { Icon } from "./Icon";
import { Text } from "./Text";

type Props = {
  name: string;
  detail: string;
  dragging?: boolean;
  onDrag?: () => void;
  onPress?: () => void;
  onDelete: () => void;
};

/** Handle geser kiri (48px), nama + detail, hapus kanan (48px). Geser hanya lewat handle. */
export function TemplateRow({ name, detail, dragging, onDrag, onPress, onDelete }: Props) {
  return (
    <View style={[styles.row, dragging && styles.dragging]}>
      <Pressable
        onPressIn={onDrag}
        delayLongPress={0}
        accessibilityRole="button"
        accessibilityLabel={`Geser ${name}`}
        style={styles.icon}
      >
        <Icon name="grip" color={theme.colors["text-muted"]} />
      </Pressable>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Edit ${name}, ${detail}`} style={styles.main}>
        <Text variant="title-md" numberOfLines={1}>
          {name}
        </Text>
        <Text variant="body" color="text-muted" numberOfLines={1}>
          {detail}
        </Text>
      </Pressable>
      <Pressable onPress={onDelete} accessibilityRole="button" accessibilityLabel={`Hapus ${name}`} style={styles.icon} android_ripple={{ color: theme.colors["danger-muted"], borderless: true }}>
        <Icon name="trash" color={theme.colors["danger-text"]} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    paddingVertical: theme.space[2],
    paddingHorizontal: theme.space[1],
    gap: theme.space[1],
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  dragging: { backgroundColor: theme.colors["card-raised"], borderColor: theme.colors.primary, ...shadow.lift },
  icon: { width: theme.size["tap-min"], height: theme.size["tap-min"], alignItems: "center", justifyContent: "center" },
  main: { flex: 1, minHeight: theme.size["tap-min"], justifyContent: "center", gap: 2 },
});
