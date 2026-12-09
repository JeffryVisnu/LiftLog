import React from "react";
import { View, type ViewProps } from "react-native";
import { theme } from "../theme/theme";

/** Kartu: `card` di atas `bg`, radius-lg, padding space-4, tanpa garis tepi. */
export function Card({ style, ...rest }: ViewProps) {
  return <View {...rest} style={[{ backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, padding: theme.space[4], gap: theme.space[3] }, style]} />;
}
