import React from "react";
import { Pressable, View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { Text } from "./Text";

type Option<T extends string> = { value: T; label: string };
type Props<T extends string> = { options: Option<T>[]; value: T; onChange: (v: T) => void; label: string };

/** Maksimal tiga opsi; segmen min 64 × 48. */
export function SegmentedControl<T extends string>({ options, value, onChange, label }: Props<T>) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.wrap}>
      {options.slice(0, 3).map((o) => {
        const sel = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="radio"
            accessibilityState={{ selected: sel }}
            onPress={() => onChange(o.value)}
            style={[styles.seg, sel && styles.sel]}
          >
            <Text variant="body-lg" color={sel ? "text" : "text-muted"} style={sel && { fontFamily: "Montserrat_700Bold" }}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: theme.colors["line-strong"],
    borderRadius: theme.radius.md,
    padding: 2,
    gap: 2,
    alignSelf: "flex-start",
  },
  seg: {
    minWidth: 64,
    minHeight: theme.size["tap-min"] - 6,
    paddingHorizontal: theme.space[3],
    borderRadius: theme.radius.md - 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "transparent",
  },
  sel: { backgroundColor: theme.colors["primary-muted"], borderColor: theme.colors.primary },
});
