import React from "react";
import { View } from "react-native";
import Svg, { Line, Rect, Text as SvgText, G } from "react-native-svg";
import { theme, fonts } from "../theme/theme";
import { fmtK } from "../lib/format";
import { useWidth } from "./useWidth";

export type BarTone = "default" | "max" | "min" | "current";
type Props = { data: { label: string; value: number; tone?: BarTone }[]; step?: number; height?: number; label: string };

const PAD = { l: 36, r: 8, t: 24, b: 24 };

/** Volume per minggu: tertinggi accent, terendah chart-2, minggu berjalan garis putus. */
export function BarChart({ data, step = 10000, height = 200, label }: Props) {
  const { width, onLayout } = useWidth();
  if (data.length === 0) return null;
  const maxV = Math.max(step, ...data.map((d) => d.value));
  const top = Math.ceil(maxV / step) * step;
  const iw = width - PAD.l - PAD.r;
  const ih = height - PAD.t - PAD.b;
  const slot = iw / data.length;
  const bw = Math.min(28, slot * 0.62);
  const y = (v: number) => PAD.t + ih - (v / top) * ih;
  const grids: number[] = [];
  for (let g = 0; g <= top; g += step) grids.push(g);

  return (
    <View onLayout={onLayout} accessible accessibilityLabel={label}>
      <Svg width={width} height={height}>
        {grids.map((g) => (
          <G key={g}>
            <Line x1={PAD.l} x2={width - PAD.r} y1={y(g)} y2={y(g)} stroke={theme.colors.line} strokeWidth={1} />
            <SvgText x={PAD.l - 6} y={y(g) + 4} fontSize={12} fontFamily={fonts.medium} fill={theme.colors["text-muted"]} textAnchor="end">
              {g === 0 ? "0" : `${g / 1000}k`}
            </SvgText>
          </G>
        ))}
        {data.map((d, i) => {
          const cx = PAD.l + slot * i + slot / 2;
          const h = Math.max(2, (d.value / top) * ih);
          const tone = d.tone ?? "default";
          const fill =
            tone === "max" ? theme.colors.accent : tone === "min" ? theme.colors["chart-2"] : tone === "current" ? theme.colors["primary-muted"] : theme.colors["chart-1"];
          const labelColor = tone === "max" ? theme.colors["accent-text"] : tone === "min" ? theme.colors["chart-2"] : theme.colors.text;
          return (
            <G key={i}>
              <Rect
                x={cx - bw / 2}
                y={y(d.value)}
                width={bw}
                height={h}
                rx={theme.radius.sm / 2}
                fill={fill}
                stroke={tone === "current" ? theme.colors["chart-1"] : undefined}
                strokeWidth={tone === "current" ? 1.5 : 0}
                strokeDasharray={tone === "current" ? "4 3" : undefined}
              />
              {tone !== "default" ? (
                <SvgText x={cx} y={y(d.value) - 6} fontSize={12} fontFamily={fonts.bold} fill={labelColor} textAnchor="middle">
                  {fmtK(d.value)}
                </SvgText>
              ) : null}
              {i % 2 === (data.length - 1) % 2 ? (
                <SvgText x={cx} y={height - 6} fontSize={12} fontFamily={fonts.medium} fill={theme.colors["text-muted"]} textAnchor="middle">
                  {d.label}
                </SvgText>
              ) : null}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}
