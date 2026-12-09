import { getDb } from "./index";
import type { Template, TemplateExercise, Muscle, ExerciseKind } from "../lib/types";

export async function listTemplates(): Promise<Template[]> {
  const db = await getDb();
  return db.getAllAsync<Template>("SELECT * FROM templates ORDER BY position, id");
}

export async function getTemplate(id: number): Promise<Template | null> {
  const db = await getDb();
  return db.getFirstAsync<Template>("SELECT * FROM templates WHERE id = ?", id);
}

export async function listTemplateExercises(templateId: number): Promise<TemplateExercise[]> {
  const db = await getDb();
  return db.getAllAsync<TemplateExercise>("SELECT * FROM template_exercises WHERE template_id = ? ORDER BY position, id", templateId);
}

export async function createTemplate(name: string): Promise<number> {
  const db = await getDb();
  const pos = await db.getFirstAsync<{ p: number }>("SELECT COALESCE(MAX(position), -1) + 1 AS p FROM templates");
  const r = await db.runAsync("INSERT INTO templates(name, dow, position) VALUES(?, NULL, ?)", name, pos?.p ?? 0);
  return r.lastInsertRowId;
}

export async function renameTemplate(id: number, name: string) {
  const db = await getDb();
  await db.runAsync("UPDATE templates SET name = ? WHERE id = ?", name, id);
}

export type TemplateSnapshot = { template: Template; exercises: TemplateExercise[] };

/** Hapus template; kembalikan salinan untuk Urungkan. */
export async function deleteTemplate(id: number): Promise<TemplateSnapshot | null> {
  const db = await getDb();
  const template = await getTemplate(id);
  if (!template) return null;
  const exercises = await listTemplateExercises(id);
  await db.runAsync("DELETE FROM template_exercises WHERE template_id = ?", id);
  await db.runAsync("DELETE FROM templates WHERE id = ?", id);
  return { template, exercises };
}

export async function restoreTemplate(snap: TemplateSnapshot) {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    const t = snap.template;
    await db.runAsync("INSERT INTO templates(id, name, dow, position) VALUES(?,?,?,?)", t.id, t.name, t.dow, t.position);
    for (const e of snap.exercises) await insertExerciseRow(e);
  });
}

/** Satu template per hari; hari yang sama dilepas dari template lain. */
export async function setTemplateDay(dow: number, templateId: number | null) {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync("UPDATE templates SET dow = NULL WHERE dow = ?", dow);
    if (templateId !== null) await db.runAsync("UPDATE templates SET dow = ? WHERE id = ?", dow, templateId);
  });
}

export type NewExercise = {
  name: string;
  muscle: Muscle;
  kind: ExerciseKind;
  default_sets: number;
  default_weight: number;
  default_seconds: number;
  each: number;
  eachable: number;
};

export async function addExercise(templateId: number, e: NewExercise): Promise<number> {
  const db = await getDb();
  const pos = await db.getFirstAsync<{ p: number }>("SELECT COALESCE(MAX(position), -1) + 1 AS p FROM template_exercises WHERE template_id = ?", templateId);
  const r = await db.runAsync(
    `INSERT INTO template_exercises(template_id, position, name, kind, muscle, default_sets, default_weight, default_seconds, each, eachable)
     VALUES(?,?,?,?,?,?,?,?,?,?)`,
    templateId, pos?.p ?? 0, e.name, e.kind, e.muscle, e.default_sets, e.default_weight, e.default_seconds, e.each, e.eachable,
  );
  return r.lastInsertRowId;
}

async function insertExerciseRow(e: TemplateExercise) {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO template_exercises(id, template_id, position, name, kind, muscle, default_sets, default_weight, default_seconds, each, eachable)
     VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
    e.id, e.template_id, e.position, e.name, e.kind, e.muscle, e.default_sets, e.default_weight, e.default_seconds, e.each, e.eachable,
  );
}

export async function updateExercise(e: TemplateExercise) {
  const db = await getDb();
  await db.runAsync(
    `UPDATE template_exercises SET name=?, kind=?, muscle=?, default_sets=?, default_weight=?, default_seconds=?, each=?, eachable=? WHERE id=?`,
    e.name, e.kind, e.muscle, e.default_sets, e.default_weight, e.default_seconds, e.each, e.eachable, e.id,
  );
}

/** Hapus satu gerakan; posisi lain tidak berubah sehingga Urungkan mengembalikan ke tempat semula. */
export async function deleteExercise(e: TemplateExercise) {
  const db = await getDb();
  await db.runAsync("DELETE FROM template_exercises WHERE id = ?", e.id);
}

export async function restoreExercise(e: TemplateExercise) {
  await insertExerciseRow(e);
}

export async function reorderExercises(ids: number[]) {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    for (let i = 0; i < ids.length; i++) await db.runAsync("UPDATE template_exercises SET position = ? WHERE id = ?", i, ids[i]);
  });
}

/** Gerakan dari riwayat, paling sering dipakai di atas (untuk pencarian Tambah Gerakan). */
export async function exerciseSuggestions(): Promise<{ name: string; muscle: Muscle; kind: ExerciseKind; each: number; weight: number; seconds: number; n: number }[]> {
  const db = await getDb();
  return db.getAllAsync(
    `SELECT exercise_name AS name, muscle, kind, MAX(each) AS each, MAX(weight) AS weight, MAX(seconds) AS seconds, COUNT(DISTINCT session_id) AS n
     FROM session_sets GROUP BY exercise_name ORDER BY n DESC, name`,
  );
}
