import React from "react";
import { Pressable, View, StyleSheet, type ViewStyle, type StyleProp } from "react-native";
import { theme, shadow, type ColorToken } from "../theme/theme";
import { Icon, type IconName } from "./Icon";
import { Text } from "./Text";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "small" | "md" | "lg";

type Props = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  icon?: IconName;
  disabled?: boolean;
  onPress?: () => void;
  children: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Hanya satu tombol utama per layar yang memakai glow. */
  glow?: boolean;
};

const HEIGHT: Record<ButtonSize, number> = { small: theme.size["tap-min"], md: theme.size["tap-comfort"], lg: theme.size["tap-primary"] };
const RADIUS: Record<ButtonSize, number> = { small: theme.radius.md, md: theme.radius.lg, lg: theme.radius.xl };

export function Button({ variant = "secondary", size = "md", full, icon, disabled, onPress, children, accessibilityLabel, style, glow = true }: Props) {
  // Label putih di atas `primary` hanya lolos kontras untuk teks besar: primary tidak pernah `small`.
  const s: ButtonSize = variant === "primary" && size === "small" ? "md" : size;
  const fg: ColorToken =
    variant === "primary" ? "on-primary" : variant === "ghost" ? "primary" : variant === "danger" ? "danger-text" : "text";
  const iconSize = s === "lg" ? 28 : s === "small" ? 20 : 24;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? children}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      android_ripple={variant === "primary" ? undefined : { color: theme.colors["primary-muted"] }}
      style={({ pressed }) => [
        styles.base,
        { minHeight: HEIGHT[s], borderRadius: RADIUS[s] },
        full && styles.full,
        variant === "primary" && { backgroundColor: pressed ? theme.colors["primary-pressed"] : theme.colors.primary },
        variant === "primary" && glow && !disabled && shadow.glowPrimary,
        variant === "secondary" && styles.secondary,
        variant === "ghost" && styles.ghost,
        variant === "danger" && styles.danger,
        disabled && styles.disabled,
        style,
      ]}
    >
      <View style={styles.inner}>
        {icon ? <Icon name={icon} size={iconSize} color={theme.colors[fg]} /> : null}
        <Text variant={s === "lg" ? "button-lg" : "button-md"} color={fg} numberOfLines={1}>
          {children}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { paddingHorizontal: theme.space[6], alignItems: "center", justifyContent: "center", overflow: "visible" },
  full: { alignSelf: "stretch" },
  inner: { flexDirection: "row", alignItems: "center", gap: theme.space[2] },
  secondary: { backgroundColor: theme.colors["card-raised"], borderWidth: 1, borderColor: theme.colors["line-strong"] },
  ghost: { borderWidth: 1.5, borderStyle: "dashed", borderColor: theme.colors["line-strong"] },
  danger: { backgroundColor: theme.colors["danger-muted"] },
  disabled: { opacity: 0.4 },
});
