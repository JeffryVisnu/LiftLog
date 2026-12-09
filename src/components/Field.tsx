import React from "react";
import { TextInput, View, StyleSheet, type TextInputProps } from "react-native";
import { theme, type } from "../theme/theme";
import { Text } from "./Text";

/** Field berlabel (label kapital di atas, angka/teks besar). */
export function Field({ label, numeric, style, ...rest }: TextInputProps & { label: string; numeric?: boolean }) {
  return (
    <View style={{ gap: theme.space[1], flex: 1 }}>
      <Text variant="label" color="text-muted">
        {label}
      </Text>
      <TextInput
        placeholderTextColor={theme.colors["text-subtle"]}
        selectTextOnFocus
        accessibilityLabel={label}
        {...rest}
        style={[styles.input, numeric ? type["num-lg"] : type["body-lg"], { color: theme.colors.text }, style]}
      />
    </View>
  );
}

/** Stepper − n + dengan target 56px. */
export function Stepper({ label, value, onChange, min = 1, max = 10, step = 1 }: { label: string; value: number; onChange: (n: number) => void; min?: number; max?: number; step?: number }) {
  const btn = (d: number, icon: string) => (
    <Text
      variant="num-lg"
      accessibilityRole="button"
      accessibilityLabel={`${d > 0 ? "Tambah" : "Kurangi"} ${label}`}
      onPress={() => onChange(Math.min(max, Math.max(min, value + d * step)))}
      style={styles.stepBtn}
    >
      {icon}
    </Text>
  );
  return (
    <View style={{ gap: theme.space[1], flex: 1 }}>
      <Text variant="label" color="text-muted">
        {label}
      </Text>
      <View style={styles.stepper}>
        {btn(-1, "−")}
        <Text variant="num-lg" style={{ flex: 1, textAlign: "center" }}>
          {step > 1 ? String(value).padStart(2, "0") : value}
        </Text>
        {btn(1, "+")}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    height: theme.size["tap-comfort"],
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors["line-strong"],
    backgroundColor: theme.colors.bg,
    paddingHorizontal: theme.space[3],
    paddingVertical: 0,
  },
  stepper: {
    height: theme.size["tap-comfort"],
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors["line-strong"],
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
  },
  stepBtn: { width: theme.size["tap-comfort"], height: theme.size["tap-comfort"], textAlign: "center", textAlignVertical: "center", lineHeight: theme.size["tap-comfort"] },
});
