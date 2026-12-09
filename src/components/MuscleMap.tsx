import React from "react";
import { View, StyleSheet } from "react-native";
import Svg, { Circle, Rect, Ellipse, G, Text as SvgText } from "react-native-svg";
import { theme, fonts } from "../theme/theme";
import { MUSCLE_LABEL, type Muscle } from "../lib/types";
import { Text } from "./Text";

type Props = { sets: Partial<Record<Muscle, number>> };

/** Peta otot skematis depan dan belakang; makin banyak set makin pekat. Tanpa pink. */
export function MuscleMap({ sets }: Props) {
  const max = Math.max(1, ...Object.values(sets).map((v) => v ?? 0));
  const fill = (m: Muscle) => (sets[m] ? theme.colors.primary : theme.colors.line);
  const op = (m: Muscle) => (sets[m] ? 0.35 + (0.65 * (sets[m] ?? 0)) / max : 1);
  const p = (m: Muscle) => ({ fill: fill(m), fillOpacity: op(m) });

  const badge = (m: Muscle, x: number, y: number) =>
    sets[m] ? (
      <G key={m}>
        <Circle cx={x} cy={y} r={10} fill={theme.colors.bg} stroke={theme.colors.text} strokeWidth={1.5} />
        <SvgText x={x} y={y + 4} fontSize={11} fontFamily={fonts.bold} fill={theme.colors.text} textAnchor="middle">
          {String(sets[m])}
        </SvgText>
      </G>
    ) : null;

  const head = <Circle cx={60} cy={20} r={13} fill={theme.colors["card-raised"]} />;
  const listed = (Object.keys(MUSCLE_LABEL) as Muscle[]).filter((m) => sets[m]);

  return (
    <View style={{ gap: theme.space[3] }}>
      <View style={styles.figures} accessible accessibilityLabel={`Peta otot: ${listed.map((m) => `${MUSCLE_LABEL[m]} ${sets[m]} set`).join(", ")}`}>
        <View style={styles.fig}>
          <Svg width={120} height={236} viewBox="0 0 120 236">
            {head}
            {/* Bahu */}
            <Ellipse cx={34} cy={48} rx={12} ry={9} {...p("bahu")} />
            <Ellipse cx={86} cy={48} rx={12} ry={9} {...p("bahu")} />
            {/* Dada */}
            <Rect x={40} y={42} width={19} height={28} rx={6} {...p("dada")} />
            <Rect x={61} y={42} width={19} height={28} rx={6} {...p("dada")} />
            {/* Core */}
            <Rect x={44} y={74} width={32} height={44} rx={6} {...p("core")} />
            {/* Lengan */}
            <Rect x={20} y={60} width={12} height={38} rx={6} {...p("lengan")} />
            <Rect x={88} y={60} width={12} height={38} rx={6} {...p("lengan")} />
            <Rect x={16} y={102} width={11} height={36} rx={5} {...p("lengan")} />
            <Rect x={93} y={102} width={11} height={36} rx={5} {...p("lengan")} />
            {/* Kaki */}
            <Rect x={42} y={124} width={17} height={56} rx={8} {...p("kaki")} />
            <Rect x={61} y={124} width={17} height={56} rx={8} {...p("kaki")} />
            <Rect x={44} y={186} width={13} height={44} rx={6} {...p("kaki")} />
            <Rect x={63} y={186} width={13} height={44} rx={6} {...p("kaki")} />
            {badge("dada", 60, 56)}
            {badge("bahu", 34, 48)}
            {badge("lengan", 94, 80)}
            {badge("core", 60, 96)}
            {badge("kaki", 50, 152)}
          </Svg>
          <Text variant="caption" color="text-muted">
            Depan
          </Text>
        </View>
        <View style={styles.fig}>
          <Svg width={120} height={236} viewBox="0 0 120 236">
            {head}
            <Ellipse cx={34} cy={48} rx={12} ry={9} {...p("bahu")} />
            <Ellipse cx={86} cy={48} rx={12} ry={9} {...p("bahu")} />
            {/* Punggung */}
            <Rect x={40} y={40} width={40} height={58} rx={8} {...p("punggung")} />
            {/* Punggung bawah (core) */}
            <Rect x={46} y={101} width={28} height={17} rx={5} {...p("core")} />
            <Rect x={20} y={60} width={12} height={38} rx={6} {...p("lengan")} />
            <Rect x={88} y={60} width={12} height={38} rx={6} {...p("lengan")} />
            <Rect x={16} y={102} width={11} height={36} rx={5} {...p("lengan")} />
            <Rect x={93} y={102} width={11} height={36} rx={5} {...p("lengan")} />
            <Rect x={42} y={122} width={36} height={20} rx={8} {...p("kaki")} />
            <Rect x={42} y={146} width={17} height={36} rx={8} {...p("kaki")} />
            <Rect x={61} y={146} width={17} height={36} rx={8} {...p("kaki")} />
            <Rect x={44} y={186} width={13} height={44} rx={6} {...p("kaki")} />
            <Rect x={63} y={186} width={13} height={44} rx={6} {...p("kaki")} />
            {badge("punggung", 60, 68)}
          </Svg>
          <Text variant="caption" color="text-muted">
            Belakang
          </Text>
        </View>
      </View>
      <View style={styles.list}>
        {listed.map((m) => (
          <View key={m} style={styles.item}>
            <Text variant="body-lg">{MUSCLE_LABEL[m]}</Text>
            <Text variant="num-md">{sets[m]}</Text>
            <Text variant="caption" color="text-muted">
              set
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  figures: { flexDirection: "row", justifyContent: "space-around" },
  fig: { alignItems: "center", gap: theme.space[1] },
  list: { flexDirection: "row", flexWrap: "wrap", gap: theme.space[3], justifyContent: "center" },
  item: { flexDirection: "row", alignItems: "baseline", gap: theme.space[1] },
});
