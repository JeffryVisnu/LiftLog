import React from "react";
import { Pressable, View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { Icon } from "./Icon";
import { PRBadge } from "./PRBadge";
import { Text } from "./Text";

type Props = {
  dow: string;
  day: number;
  title: string;
  meta: string;
  pr?: boolean;
  open: boolean;
  onToggle: () => void;
  children?: React.ReactNode;
};

/** Seluruh kepala baris satu target sentuh (min 76px). */
export function SessionItem({ dow, day, title, meta, pr, open, onToggle, children }: Props) {
  return (
    <View style={styles.card}>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        android_ripple={{ color: theme.colors["primary-muted"] }}
        style={styles.head}
      >
        <View style={styles.date}>
          <Text variant="caption" color="text-muted">
            {dow}
          </Text>
          <Text variant="num-md">{day}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="title-md" numberOfLines={1}>
            {title}
          </Text>
          <Text variant="body" color="text-muted" numberOfLines={2}>
            {meta}
          </Text>
          {pr ? <PRBadge>PR</PRBadge> : null}
        </View>
        <View style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}>
          <Icon name="chevron-down" color={theme.colors["text-muted"]} />
        </View>
      </Pressable>
      {open ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

/** Detail bertumpuk: nama gerakan di atas, set "beban × reps" berurutan di bawahnya. */
export function DetailStack({ name, sets, pr }: { name: string; sets: string; pr?: boolean }) {
  return (
    <View style={{ gap: 2 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: theme.space[2] }}>
        <Text variant="body-lg" style={{ fontFamily: "Montserrat_700Bold" }}>
          {name}
        </Text>
        {pr ? <PRBadge>PR</PRBadge> : null}
      </View>
      <Text variant="body" color="text-muted">
        {sets}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, overflow: "hidden" },
  head: { minHeight: 76, flexDirection: "row", alignItems: "center", gap: theme.space[3], padding: theme.space[4] },
  date: { width: 44, alignItems: "center" },
  body: { paddingHorizontal: theme.space[4], paddingBottom: theme.space[4], gap: theme.space[3] },
});
