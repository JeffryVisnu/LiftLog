import React, { useEffect, useMemo, useState } from "react";
import { Pressable, TextInput, View, StyleSheet } from "react-native";
import { theme, type } from "../../theme/theme";
import { Sheet } from "../../components/Sheet";
import { Icon } from "../../components/Icon";
import { Text } from "../../components/Text";
import { exerciseSuggestions, type NewExercise } from "../../db/templates";
import { EXERCISE_CATALOG } from "../../db/seedData";
import { MUSCLE_LABEL } from "../../lib/types";
import { fmtNum } from "../../lib/format";

type Suggestion = NewExercise & { uses: number };
type Props = { visible: boolean; onClose: () => void; onPick: (e: NewExercise, isNew: boolean) => void; exclude?: string[] };

/** Pencarian gerakan; hasil teratas dari riwayat. */
export function AddExerciseSheet({ visible, onClose, onPick, exclude = [] }: Props) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState<Suggestion[]>([]);

  useEffect(() => {
    if (!visible) return;
    setQ("");
    exerciseSuggestions().then((rows) => {
      const byName = new Map<string, Suggestion>();
      for (const r of rows) {
        const cat = EXERCISE_CATALOG.find((c) => c.name === r.name);
        byName.set(r.name, {
          name: r.name,
          muscle: r.muscle,
          kind: r.kind,
          default_sets: 3,
          default_weight: r.kind === "time" ? 0 : r.weight,
          default_seconds: r.kind === "time" ? r.seconds || 60 : 0,
          each: r.each,
          eachable: cat ? (cat.eachable ? 1 : 0) : r.each ? 1 : 0,
          uses: r.n,
        });
      }
      for (const c of EXERCISE_CATALOG) {
        if (!byName.has(c.name))
          byName.set(c.name, { name: c.name, muscle: c.muscle, kind: c.kind, default_sets: 3, default_weight: 0, default_seconds: c.kind === "time" ? 60 : 0, each: 0, eachable: c.eachable ? 1 : 0, uses: 0 });
      }
      setItems([...byName.values()]);
    });
  }, [visible]);

  const query = q.trim().toLowerCase();
  const results = useMemo(
    () => items.filter((i) => !exclude.includes(i.name) && (query === "" || i.name.toLowerCase().includes(query))).slice(0, 30),
    [items, query, exclude],
  );
  const exact = items.some((i) => i.name.toLowerCase() === query);

  return (
    <Sheet visible={visible} title="Tambah Gerakan" onClose={onClose}>
      <View style={styles.search}>
        <Icon name="search" color={theme.colors["text-muted"]} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Cari gerakan"
          placeholderTextColor={theme.colors["text-subtle"]}
          accessibilityLabel="Cari gerakan"
          autoCapitalize="words"
          style={[type["body-lg"], styles.input]}
        />
      </View>
      {query && !exact ? (
        <Row
          title={`Buat "${q.trim()}"`}
          detail="Gerakan baru"
          icon="plus"
          onPress={() =>
            onPick({ name: q.trim(), muscle: "dada", kind: "weight", default_sets: 3, default_weight: 0, default_seconds: 0, each: 0, eachable: 1 }, true)
          }
        />
      ) : null}
      <Text variant="label" color="text-muted">
        {query ? "Hasil" : "Sering dipakai"}
      </Text>
      <View style={{ gap: theme.space[1] }}>
        {results.map((r) => (
          <Row
            key={r.name}
            title={r.name}
            detail={`${MUSCLE_LABEL[r.muscle]}${r.kind === "time" ? " · durasi" : r.default_weight > 0 ? ` · ${fmtNum(r.default_weight)} kg${r.each ? " each" : ""}` : ""}${r.uses ? ` · ${r.uses}× dipakai` : ""}`}
            onPress={() => {
              const { uses: _u, ...e } = r;
              onPick(e, false);
            }}
          />
        ))}
        {results.length === 0 && !query ? (
          <Text variant="body" color="text-muted">
            Semua gerakan sudah ada di daftar.
          </Text>
        ) : null}
      </View>
    </Sheet>
  );
}

function Row({ title, detail, onPress, icon }: { title: string; detail: string; onPress: () => void; icon?: "plus" }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" android_ripple={{ color: theme.colors["primary-muted"] }} style={styles.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text variant="title-md">{title}</Text>
        <Text variant="body" color="text-muted">
          {detail}
        </Text>
      </View>
      <Icon name={icon ?? "plus"} color={theme.colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.space[2],
    height: theme.size["tap-comfort"],
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors["line-strong"],
    backgroundColor: theme.colors.bg,
    paddingHorizontal: theme.space[3],
  },
  input: { flex: 1, color: theme.colors.text, paddingVertical: 0 },
  row: { minHeight: 64, flexDirection: "row", alignItems: "center", gap: theme.space[3], paddingVertical: theme.space[2], borderBottomWidth: 1, borderBottomColor: theme.colors.line },
});
