import React from "react";
import { View } from "react-native";
import Svg, { Circle, Line, Path, Rect, Text as SvgText, G } from "react-native-svg";
import { theme, fonts } from "../theme/theme";
import { fmtNum } from "../lib/format";
import { useWidth } from "./useWidth";

type Props = {
  data: { x: string; y: number }[];
  prIndex?: number;
  prLabel?: string;
  unit?: string;
  height?: number;
  label: string;
};

const PAD = { l: 36, r: 16, t: 34, b: 24 };

/** Garis chart-1 3px; titik biasa berlubang; titik PR accent dengan pil label; titik terendah "Awal". */
export function LineChart({ data, prIndex, prLabel, unit = "kg", height = 200, label }: Props) {
  const { width, onLayout } = useWidth();
  if (data.length === 0) return null;
  const ys = data.map((d) => d.y);
  const maxIdx = prIndex ?? ys.indexOf(Math.max(...ys));
  const minIdx = ys.indexOf(Math.min(...ys));
  let lo = Math.min(...ys);
  let hi = Math.max(...ys);
  if (hi === lo) {
    hi += 2.5;
    lo -= 2.5;
  }
  const span = hi - lo;
  lo = Math.max(0, lo - span * 0.25);
  hi = hi + span * 0.15;
  const iw = width - PAD.l - PAD.r;
  const ih = height - PAD.t - PAD.b;
  const x = (i: number) => PAD.l + (data.length === 1 ? iw / 2 : (iw * i) / (data.length - 1));
  const y = (v: number) => PAD.t + ih - ((v - lo) / (hi - lo)) * ih;
  const grid = [lo, (lo + hi) / 2, hi];
  const d = data.map((p, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(p.y)}`).join(" ");
  const pr = data[maxIdx];
  const prText = prLabel ?? `PR ${fmtNum(pr.y)} ${unit}`;
  const pillW = prText.length * 7 + 16;
  const pillX = Math.min(Math.max(x(maxIdx) - pillW / 2, PAD.l), width - PAD.r - pillW);

  return (
    <View onLayout={onLayout} accessible accessibilityLabel={label}>
      <Svg width={width} height={height}>
        {grid.map((g, i) => (
          <G key={i}>
            <Line x1={PAD.l} x2={width - PAD.r} y1={y(g)} y2={y(g)} stroke={theme.colors.line} strokeWidth={1} />
            <SvgText x={PAD.l - 6} y={y(g) + 4} fontSize={12} fontFamily={fonts.medium} fill={theme.colors["text-muted"]} textAnchor="end">
              {fmtNum(g, g < 10 ? 1 : 0)}
            </SvgText>
          </G>
        ))}
        <Path d={d} stroke={theme.colors["chart-1"]} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" />
        {data.map((p, i) =>
          i === maxIdx || i === minIdx ? null : (
            <Circle key={i} cx={x(i)} cy={y(p.y)} r={4.5} fill={theme.colors.card} stroke={theme.colors["chart-1"]} strokeWidth={2.5} />
          ),
        )}
        {minIdx !== maxIdx ? (
          <G>
            <Circle cx={x(minIdx)} cy={y(data[minIdx].y)} r={5} fill={theme.colors.card} stroke={theme.colors["chart-2"]} strokeWidth={3} />
            <SvgText x={x(minIdx)} y={y(data[minIdx].y) + 20} fontSize={12} fontFamily={fonts.bold} fill={theme.colors["chart-2"]} textAnchor={minIdx === 0 ? "start" : "middle"}>
              {`Awal ${fmtNum(data[minIdx].y)}`}
            </SvgText>
          </G>
        ) : null}
        <Circle cx={x(maxIdx)} cy={y(pr.y)} r={7} fill={theme.colors.accent} stroke={theme.colors.card} strokeWidth={2} />
        <Rect x={pillX} y={y(pr.y) - 34} width={pillW} height={22} rx={11} fill={theme.colors["accent-muted"]} />
        <SvgText x={pillX + pillW / 2} y={y(pr.y) - 19} fontSize={12} fontFamily={fonts.bold} fill={theme.colors["accent-text"]} textAnchor="middle">
          {prText}
        </SvgText>
        {data.map((p, i) =>
          i % 2 === 0 || i === data.length - 1 ? (
            <SvgText key={`x${i}`} x={x(i)} y={height - 6} fontSize={12} fontFamily={fonts.medium} fill={theme.colors["text-muted"]} textAnchor="middle">
              {p.x}
            </SvgText>
          ) : null,
        )}
      </Svg>
    </View>
  );
}
