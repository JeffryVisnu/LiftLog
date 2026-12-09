import React from "react";
import { Pressable, View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";

type Props = { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean };

/** Area sentuh 60 × 48. Nyala: track primary, knob putih. Mati: card-raised + border line-strong. */
export function Toggle({ checked, onChange, label, disabled }: Props) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked, disabled: !!disabled }}
      disabled={disabled}
      onPress={() => onChange(!checked)}
      style={[styles.hit, disabled && { opacity: 0.4 }]}
    >
      <View style={[styles.track, checked ? styles.on : styles.off]}>
        <View style={[styles.knob, { alignSelf: checked ? "flex-end" : "flex-start", backgroundColor: checked ? theme.colors["on-primary"] : theme.colors["text-muted"] }]} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  hit: { width: 60, height: theme.size["tap-min"], alignItems: "center", justifyContent: "center" },
  track: { width: 52, height: 32, borderRadius: theme.radius.pill, padding: 3, justifyContent: "center", borderWidth: 1 },
  on: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
  off: { backgroundColor: theme.colors["card-raised"], borderColor: theme.colors["line-strong"] },
  knob: { width: 24, height: 24, borderRadius: theme.radius.pill },
});
