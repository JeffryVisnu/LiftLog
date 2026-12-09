import React, { useEffect } from "react";
import { Pressable, View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "../theme/theme";
import { useSnackbar } from "../store/snackbar";
import { Text } from "./Text";

const DURATION = 5000;

/** Host tunggal: satu snackbar dalam satu waktu, yang baru menggantikan yang lama. */
export function SnackbarHost() {
  const { id, message, actionLabel, onAction, bottom, hide } = useSnackbar();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(hide, DURATION);
    return () => clearTimeout(t);
  }, [id, message, hide]);

  if (!message) return null;
  return (
    <View pointerEvents="box-none" style={[styles.host, { bottom: insets.bottom + bottom + theme.space[2] }]}>
      <View accessibilityLiveRegion="polite" style={styles.bar}>
        <Text variant="body-lg" style={styles.msg} numberOfLines={2}>
          {message}
        </Text>
        {actionLabel ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onAction?.();
              hide();
            }}
            hitSlop={8}
            style={styles.action}
          >
            <Text variant="button-md" style={{ color: theme.colors["primary-ink"] }}>
              {actionLabel}
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { position: "absolute", left: theme.space[4], right: theme.space[4] },
  bar: {
    backgroundColor: theme.colors.text,
    borderRadius: theme.radius.md,
    minHeight: theme.size["tap-comfort"],
    paddingLeft: theme.space[4],
    paddingRight: theme.space[2],
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[3],
  },
  msg: { flex: 1, color: theme.colors.bg },
  action: { minHeight: theme.size["tap-min"], paddingHorizontal: theme.space[3], justifyContent: "center" },
});
