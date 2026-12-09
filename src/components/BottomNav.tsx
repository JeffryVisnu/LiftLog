import React from "react";
import { Pressable, View, StyleSheet } from "react-native";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "../theme/theme";
import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";

const ITEMS: Record<string, { label: string; icon: IconName }> = {
  index: { label: "Beranda", icon: "home" },
  riwayat: { label: "Riwayat", icon: "history" },
  analisis: { label: "Analisis", icon: "chart" },
  template: { label: "Template", icon: "template" },
};

/** Empat tujuan tetap; tiap item satu per empat lebar penuh, label selalu tampil. */
export function BottomNav({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { height: theme.size["nav-height"] + insets.bottom, paddingBottom: insets.bottom }]}>
      {state.routes.map((route, i) => {
        const item = ITEMS[route.name];
        if (!item) return null;
        const active = state.index === i;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            accessibilityLabel={item.label}
            android_ripple={{ color: theme.colors["primary-muted"] }}
            onPress={() => {
              const e = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
              if (!active && !e.defaultPrevented) navigateToTab(route.key);
            }}
            style={styles.item}
          >
            <View style={[styles.pill, active && styles.pillActive]}>
              <Icon name={item.icon} size={24} color={active ? theme.colors.primary : theme.colors["text-muted"]} />
            </View>
            <Text variant="caption" color={active ? "text" : "text-muted"} style={active && { fontFamily: "Montserrat_700Bold" }}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: theme.colors.card,
    borderTopWidth: 1,
    borderTopColor: theme.colors.line,
  },
  item: { flex: 1, alignItems: "center", justifyContent: "center", gap: theme.space[1], minHeight: theme.size["tap-min"] },
  pill: { height: 32, width: 64, borderRadius: theme.radius.pill, alignItems: "center", justifyContent: "center" },
  pillActive: { backgroundColor: theme.colors["primary-muted"] },
});
