import React from "react";
import { Pressable, View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { Button } from "./Button";
import { Chip } from "./Chip";
import { Icon } from "./Icon";
import { SetHead, SetRow } from "./SetRow";
import { Text } from "./Text";

export type CardSet = { weight: string; reps: string; seconds: string; done: boolean; prefilled: boolean };

type Props = {
  name: string;
  kind?: "weight" | "time";
  /** Teks acuan sesi lalu, misalnya "30 kg × 10, 10, 8". */
  previous?: string | null;
  sets: CardSet[];
  each: boolean;
  eachable: boolean;
  open: boolean;
  onToggleOpen: () => void;
  onToggleEach: () => void;
  onChangeSet: (i: number, patch: Partial<CardSet>) => void;
  onToggleSet: (i: number) => void;
  onAddSet: () => void;
  onRemoveSet?: (i: number) => void;
};

export function ExerciseCard({ name, kind = "weight", previous, sets, each, eachable, open, onToggleOpen, onToggleEach, onChangeSet, onToggleSet, onAddSet, onRemoveSet }: Props) {
  const doneCount = sets.filter((s) => s.done).length;
  const allDone = sets.length > 0 && doneCount === sets.length;
  const activeIdx = sets.findIndex((s) => !s.done);
  const canEach = eachable && kind !== "time";

  return (
    <View style={[styles.card, open && styles.open]}>
      <Pressable
        onPress={onToggleOpen}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${name}, ${doneCount} dari ${sets.length} set`}
        style={styles.head}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="title-md" numberOfLines={2}>
            {name}
          </Text>
          <Text variant="body" color="text-muted" numberOfLines={1}>
            {previous ? `Sesi lalu: ${previous}` : "Belum ada sesi lalu. Isi beban awal."}
          </Text>
        </View>
        <View style={styles.count}>
          {allDone ? <Icon name="check" size={16} color={theme.colors.primary} /> : null}
          <Text variant="num-md" color={allDone ? "primary" : "text-muted"}>
            {doneCount}/{sets.length}
          </Text>
        </View>
        <Icon name="chevron-down" size={24} color={theme.colors["text-muted"]} />
      </Pressable>

      {open ? (
        <View style={{ gap: theme.space[2] }}>
          {canEach ? (
            <View style={{ flexDirection: "row" }}>
              <Chip selected={each} onPress={onToggleEach} size="small" title="Beban per tangan">
                Each
              </Chip>
            </View>
          ) : null}
          <SetHead kind={kind} each={each && canEach} />
          {sets.map((s, i) => (
            <SetRow
              key={i}
              index={i + 1}
              kind={kind}
              weight={s.weight}
              reps={s.reps}
              seconds={s.seconds}
              done={s.done}
              prefilled={s.prefilled}
              active={i === activeIdx}
              onWeight={(t) => onChangeSet(i, { weight: t, prefilled: false })}
              onReps={(t) => onChangeSet(i, { reps: t, prefilled: false })}
              onSeconds={(t) => onChangeSet(i, { seconds: t, prefilled: false })}
              onToggle={() => onToggleSet(i)}
              onLongPress={onRemoveSet ? () => onRemoveSet(i) : undefined}
            />
          ))}
          <Button variant="ghost" size="small" icon="plus" full onPress={onAddSet} accessibilityLabel={`Tambah set ${name}`}>
            Set
          </Button>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, padding: theme.space[4], gap: theme.space[3] },
  open: {},
  head: { flexDirection: "row", alignItems: "center", gap: theme.space[3], minHeight: theme.size["tap-min"] },
  count: { flexDirection: "row", alignItems: "center", gap: theme.space[1] },
});
