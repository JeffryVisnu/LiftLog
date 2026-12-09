import React, { useEffect, useState } from "react";
import { View } from "react-native";
import { theme } from "../../theme/theme";
import { Sheet } from "../../components/Sheet";
import { Field, Stepper } from "../../components/Field";
import { SegmentedControl } from "../../components/SegmentedControl";
import { Chip, ChipWrap } from "../../components/Chip";
import { SettingRow } from "../../components/SettingRow";
import { Toggle } from "../../components/Toggle";
import { Button } from "../../components/Button";
import { Text } from "../../components/Text";
import { fmtNum, parseNum } from "../../lib/format";
import { MUSCLE_LABEL, type Muscle, type TemplateExercise } from "../../lib/types";

type Props = { exercise: TemplateExercise | null; onClose: () => void; onSave: (e: TemplateExercise) => void };

/** Edit jumlah set, beban default, Each, jenis (beban/durasi) dan kelompok otot. */
export function ExerciseEditSheet({ exercise, onClose, onSave }: Props) {
  const [draft, setDraft] = useState<TemplateExercise | null>(exercise);
  const [weightText, setWeightText] = useState("");
  const [secText, setSecText] = useState("");

  useEffect(() => {
    setDraft(exercise);
    setWeightText(exercise && exercise.default_weight > 0 ? fmtNum(exercise.default_weight, 2) : "");
    setSecText(exercise ? String(exercise.default_seconds || 60) : "60");
  }, [exercise]);

  if (!draft) return null;
  const patch = (p: Partial<TemplateExercise>) => setDraft({ ...draft, ...p });
  const weightValid = weightText.trim() === "" || !isNaN(parseNum(weightText));

  const save = () => {
    const w = parseNum(weightText);
    const s = parseInt(secText, 10);
    onSave({
      ...draft,
      name: draft.name.trim() || exercise!.name,
      default_weight: isNaN(w) ? 0 : w,
      default_seconds: draft.kind === "time" ? (isNaN(s) || s <= 0 ? 60 : s) : 0,
      each: draft.kind === "time" || !draft.eachable ? 0 : draft.each,
    });
  };

  return (
    <Sheet
      visible={!!exercise}
      title="Edit gerakan"
      onClose={onClose}
      footer={
        <Button variant="primary" size="md" full onPress={save} disabled={!weightValid} glow={false}>
          Simpan
        </Button>
      }
    >
      <Field label="Nama gerakan" value={draft.name} onChangeText={(t) => patch({ name: t })} autoCapitalize="words" />
      <View style={{ gap: theme.space[1] }}>
        <Text variant="label" color="text-muted">
          Jenis
        </Text>
        <SegmentedControl
          label="Jenis gerakan"
          value={draft.kind}
          onChange={(k) => patch({ kind: k })}
          options={[
            { value: "weight", label: "Beban" },
            { value: "time", label: "Durasi" },
          ]}
        />
      </View>
      <View style={{ flexDirection: "row", gap: theme.space[3] }}>
        <Stepper label="Jumlah set" value={draft.default_sets} onChange={(n) => patch({ default_sets: n })} />
        {draft.kind === "time" ? (
          <Field label="Detik" numeric value={secText} onChangeText={setSecText} keyboardType="number-pad" inputMode="numeric" />
        ) : (
          <Field
            label={draft.each ? "Kg / tangan" : "Kg"}
            numeric
            value={weightText}
            onChangeText={setWeightText}
            keyboardType="decimal-pad"
            inputMode="decimal"
            placeholder="0"
          />
        )}
      </View>
      {!weightValid ? (
        <Text variant="body" color="danger-text">
          Beban harus berupa angka, misalnya 37,5.
        </Text>
      ) : null}
      {draft.kind === "weight" ? (
        <View>
          <SettingRow title="Bisa per tangan" description="Matikan untuk mesin dan cable.">
            <Toggle label="Bisa per tangan" checked={!!draft.eachable} onChange={(v) => patch({ eachable: v ? 1 : 0, each: v ? draft.each : 0 })} />
          </SettingRow>
          {draft.eachable ? (
            <SettingRow title="Each" description="Beban per tangan, volume dihitung dua kali.">
              <Toggle label="Each" checked={!!draft.each} onChange={(v) => patch({ each: v ? 1 : 0 })} />
            </SettingRow>
          ) : null}
        </View>
      ) : null}
      <View style={{ gap: theme.space[2] }}>
        <Text variant="label" color="text-muted">
          Kelompok otot
        </Text>
        <ChipWrap>
          {(Object.keys(MUSCLE_LABEL) as Muscle[]).map((m) => (
            <Chip key={m} size="small" selected={draft.muscle === m} onPress={() => patch({ muscle: m })}>
              {MUSCLE_LABEL[m]}
            </Chip>
          ))}
        </ChipWrap>
      </View>
    </Sheet>
  );
}
