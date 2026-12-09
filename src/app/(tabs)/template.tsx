import React, { useCallback, useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { useFocusEffect } from "expo-router";
import DraggableFlatList, { type RenderItemParams } from "react-native-draggable-flatlist";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme } from "../../theme/theme";
import { Text } from "../../components/Text";
import { Chip, ChipRow } from "../../components/Chip";
import { Button } from "../../components/Button";
import { TemplateRow } from "../../components/TemplateRow";
import { Sheet } from "../../components/Sheet";
import { Field } from "../../components/Field";
import { ExerciseEditSheet } from "../../features/template/ExerciseEditSheet";
import { AddExerciseSheet } from "../../features/template/AddExerciseSheet";
import {
  addExercise,
  createTemplate,
  deleteExercise,
  deleteTemplate,
  listTemplateExercises,
  listTemplates,
  renameTemplate,
  reorderExercises,
  restoreExercise,
  restoreTemplate,
  updateExercise,
} from "../../db/templates";
import { showUndo } from "../../store/snackbar";
import { bumpData } from "../../store/dataVersion";
import { syncReminders } from "../../lib/reminders";
import { exerciseDetail, DAY_LONG } from "../../lib/describe";
import type { Template, TemplateExercise } from "../../lib/types";

const SNACK_BOTTOM = theme.size["nav-height"];

export default function TemplateScreen() {
  const insets = useSafeAreaInsets();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [rows, setRows] = useState<TemplateExercise[]>([]);
  const [editing, setEditing] = useState<TemplateExercise | null>(null);
  const [adding, setAdding] = useState(false);
  const [renaming, setRenaming] = useState<string | null>(null);

  const loadTemplates = useCallback(async () => {
    const ts = await listTemplates();
    setTemplates(ts);
    setSelectedId((cur) => (cur !== null && ts.some((t) => t.id === cur) ? cur : ts[0]?.id ?? null));
  }, []);

  const loadRows = useCallback(async (id: number | null) => {
    setRows(id === null ? [] : await listTemplateExercises(id));
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadTemplates();
    }, [loadTemplates]),
  );
  useEffect(() => {
    loadRows(selectedId);
  }, [selectedId, loadRows]);

  const selected = templates.find((t) => t.id === selectedId) ?? null;

  const onDelete = async (e: TemplateExercise) => {
    setRows((r) => r.filter((x) => x.id !== e.id));
    await deleteExercise(e);
    bumpData();
    showUndo(`${e.name} dihapus`, async () => {
      await restoreExercise(e);
      bumpData();
      loadRows(e.template_id);
    }, SNACK_BOTTOM);
  };

  const onDragEnd = async ({ data }: { data: TemplateExercise[] }) => {
    setRows(data);
    await reorderExercises(data.map((d) => d.id));
    bumpData();
  };

  const onNewTemplate = async () => {
    const id = await createTemplate("Template baru");
    await loadTemplates();
    setSelectedId(id);
    setRenaming("Template baru");
    bumpData();
  };

  const onDeleteTemplate = async () => {
    if (!selected) return;
    const snap = await deleteTemplate(selected.id);
    await loadTemplates();
    bumpData();
    syncReminders().catch(() => {});
    if (snap)
      showUndo(`${snap.template.name} dihapus`, async () => {
        await restoreTemplate(snap);
        await loadTemplates();
        setSelectedId(snap.template.id);
        bumpData();
        syncReminders().catch(() => {});
      }, SNACK_BOTTOM);
  };

  const renderItem = ({ item, drag, isActive }: RenderItemParams<TemplateExercise>) => (
    <View style={{ paddingHorizontal: theme.space[4], paddingBottom: theme.space[2] }}>
      <TemplateRow name={item.name} detail={exerciseDetail(item)} dragging={isActive} onDrag={drag} onPress={() => setEditing(item)} onDelete={() => onDelete(item)} />
    </View>
  );

  const header = (
    <View style={[styles.header, { paddingTop: insets.top + theme.space[4] }]}>
      <Text variant="title-xl" accessibilityRole="header">
        Template
      </Text>
      <ChipRow>
        {templates.map((t) => (
          <Chip key={t.id} selected={t.id === selectedId} onPress={() => setSelectedId(t.id)}>
            {t.name}
          </Chip>
        ))}
        <Chip icon="plus" onPress={onNewTemplate} title="Template baru">
          Baru
        </Chip>
      </ChipRow>
      {selected ? (
        <View style={{ gap: theme.space[1] }}>
          <Text variant="title-lg">{selected.name}</Text>
          <Text variant="body" color="text-muted">
            {selected.dow !== null ? `Jadwal: ${DAY_LONG[selected.dow]}` : "Belum terjadwal. Atur hari di Pengaturan."} · {rows.length} gerakan
          </Text>
          <View style={styles.actions}>
            <Button variant="secondary" size="small" icon="edit" onPress={() => setRenaming(selected.name)}>
              Ganti Nama
            </Button>
            <Button variant="danger" size="small" icon="trash" onPress={onDeleteTemplate} accessibilityLabel={`Hapus template ${selected.name}`}>
              Hapus
            </Button>
          </View>
        </View>
      ) : (
        <Text variant="body" color="text-muted">
          Belum ada template. Buat dengan Baru.
        </Text>
      )}
    </View>
  );

  const footer = selected ? (
    <View style={{ paddingHorizontal: theme.space[4], paddingTop: theme.space[2], paddingBottom: theme.space[10] + SNACK_BOTTOM }}>
      <Button variant="ghost" icon="plus" full onPress={() => setAdding(true)}>
        Tambah Gerakan
      </Button>
    </View>
  ) : undefined;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      <DraggableFlatList
        data={rows}
        keyExtractor={(i) => String(i.id)}
        renderItem={renderItem}
        onDragEnd={onDragEnd}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        activationDistance={8}
        containerStyle={{ flex: 1 }}
      />

      <ExerciseEditSheet
        exercise={editing}
        onClose={() => setEditing(null)}
        onSave={async (e) => {
          await updateExercise(e);
          setEditing(null);
          loadRows(e.template_id);
          bumpData();
        }}
      />

      <AddExerciseSheet
        visible={adding}
        exclude={rows.map((r) => r.name)}
        onClose={() => setAdding(false)}
        onPick={async (e, isNew) => {
          if (!selected) return;
          const id = await addExercise(selected.id, e);
          setAdding(false);
          const fresh = await listTemplateExercises(selected.id);
          setRows(fresh);
          bumpData();
          if (isNew) setEditing(fresh.find((r) => r.id === id) ?? null);
        }}
      />

      <Sheet
        visible={renaming !== null}
        title="Nama template"
        onClose={() => setRenaming(null)}
        footer={
          <Button
            variant="primary"
            size="md"
            full
            glow={false}
            disabled={!renaming?.trim()}
            onPress={async () => {
              if (!selected || !renaming?.trim()) return;
              await renameTemplate(selected.id, renaming.trim());
              setRenaming(null);
              loadTemplates();
              bumpData();
              syncReminders().catch(() => {});
            }}
          >
            Simpan
          </Button>
        }
      >
        <Field label="Nama" value={renaming ?? ""} onChangeText={setRenaming} autoFocus />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: theme.space[4], gap: theme.space[4], paddingBottom: theme.space[4] },
  actions: { flexDirection: "row", gap: theme.space[2], marginTop: theme.space[2] },
});
