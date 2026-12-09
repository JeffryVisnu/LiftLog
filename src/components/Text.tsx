import React from "react";
import { Text as RNText, type TextProps } from "react-native";
import { theme, type ColorToken, type TypeToken, type } from "../theme/theme";

type Props = TextProps & { variant?: TypeToken; color?: ColorToken };

/** Satu-satunya cara menulis teks: gaya dan warna selalu dari token. */
export function Text({ variant = "body", color = "text", style, ...rest }: Props) {
  return <RNText {...rest} style={[type[variant], { color: theme.colors[color] }, style]} />;
}
