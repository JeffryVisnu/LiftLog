import React from "react";
import { Pressable, TextInput, View, StyleSheet } from "react-native";
import { theme, type } from "../theme/theme";
import { Icon } from "./Icon";
import { Text } from "./Text";

export type SetRowProps = {
  index: number;
  kind?: "weight" | "time";
  weight: string;
  reps: string;
  seconds: string;
  done: boolean;
  active?: boolean;
  /** Nilai dari sesi lalu yang belum dikonfirmasi (teks abu-abu). */
  prefilled?: boolean;
  onWeight?: (t: string) => void;
  onReps?: (t: string) => void;
  onSeconds?: (t: string) => void;
  onToggle: () => void;
  onLongPress?: () => void;
};

/** Komponen yang paling sering disentuh: semua target 56px. */
export function SetRow({ index, kind = "weight", weight, reps, seconds, done, active, prefilled, onWeight, onReps, onSeconds, onToggle, onLongPress }: SetRowProps) {
  const textColor = prefilled && !done ? theme.colors["text-muted"] : theme.colors.text;
  const fieldStyle = [styles.field, done && styles.fieldDone, { color: textColor }];
  return (
    <View style={[styles.row, active && styles.active]}>
      <Pressable onLongPress={onLongPress} style={styles.num} accessibilityLabel={`Set ${index}`}>
        <Text variant="num-md" color={done ? "primary" : "text-muted"}>
          {index}
        </Text>
      </Pressable>
      {kind === "time" ? (
        <TextInput
          value={seconds}
          onChangeText={onSeconds}
          keyboardType="number-pad"
          inputMode="numeric"
          selectTextOnFocus
          placeholder="0"
          placeholderTextColor={theme.colors["text-subtle"]}
          accessibilityLabel={`Detik set ${index}`}
          style={[fieldStyle, { flex: 2 + 0 }]}
        />
      ) : (
        <>
          <TextInput
            value={weight}
            onChangeText={onWeight}
            keyboardType="decimal-pad"
            inputMode="decimal"
            selectTextOnFocus
            placeholder="0"
            placeholderTextColor={theme.colors["text-subtle"]}
            accessibilityLabel={`Beban set ${index}`}
            style={fieldStyle}
          />
          <TextInput
            value={reps}
            onChangeText={onReps}
            keyboardType="number-pad"
            inputMode="numeric"
            selectTextOnFocus
            placeholder="0"
            placeholderTextColor={theme.colors["text-subtle"]}
            accessibilityLabel={`Reps set ${index}`}
            style={fieldStyle}
          />
        </>
      )}
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={`Centang set ${index}`}
        onPress={onToggle}
        android_ripple={{ color: theme.colors["primary-muted"], borderless: true }}
        style={[styles.check, done && styles.checkDone]}
      >
        <Icon name="check" size={28} strokeWidth={done ? 3 : 2} color={done ? theme.colors["on-primary"] : theme.colors["text-subtle"]} />
      </Pressable>
    </View>
  );
}

/** Kepala kolom: satuan ditulis di sini, bukan di dalam field. */
export function SetHead({ kind = "weight", each }: { kind?: "weight" | "time"; each?: boolean }) {
  return (
    <View style={[styles.rowHead]}>
      <Text variant="label" color="text-muted" style={styles.numHead}>
        Set
      </Text>
      {kind === "time" ? (
        <Text variant="label" color="text-muted" style={{ flex: 2, textAlign: "center" }}>
          Detik
        </Text>
      ) : (
        <>
          <Text variant="label" color="text-muted" style={{ flex: 1, textAlign: "center" }}>
            {each ? "Kg / tangan" : "Kg"}
          </Text>
          <Text variant="label" color="text-muted" style={{ flex: 1, textAlign: "center" }}>
            Reps
          </Text>
        </>
      )}
      <View style={{ width: theme.size["tap-comfort"] }} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
    padding: theme.space[1],
    borderRadius: theme.radius.md + 4,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  rowHead: { flexDirection: "row", alignItems: "center", gap: theme.space[2], paddingHorizontal: theme.space[1] + 1.5 },
  active: { backgroundColor: theme.colors["card-raised"], borderColor: theme.colors.primary },
  num: { width: 32, height: theme.size["tap-comfort"], alignItems: "center", justifyContent: "center" },
  numHead: { width: 32, textAlign: "center" },
  field: {
    flex: 1,
    height: theme.size["tap-comfort"],
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors["line-strong"],
    backgroundColor: theme.colors.bg,
    textAlign: "center",
    paddingVertical: 0,
    ...type["num-lg"],
  },
  fieldDone: { backgroundColor: theme.colors["primary-muted"], borderColor: theme.colors["primary-muted"] },
  check: {
    width: theme.size["tap-comfort"],
    height: theme.size["tap-comfort"],
    borderRadius: theme.radius.md,
    borderWidth: 1.5,
    borderColor: theme.colors["line-strong"],
    alignItems: "center",
    justifyContent: "center",
  },
  checkDone: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
});
