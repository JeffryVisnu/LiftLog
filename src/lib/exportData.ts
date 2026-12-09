import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { getDb } from "../db";
import { setVolume } from "./calc";

type Row = Record<string, string | number | null>;

const csvCell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** CSV: satu baris per set (UTF-8, pemisah koma, angka titik agar terbaca spreadsheet apa pun). */
export function toCsv(rows: Row[]): string {
  if (rows.length === 0) return "";
  const cols = Object.keys(rows[0]);
  return [cols.join(","), ...rows.map((r) => cols.map((c) => csvCell(r[c])).join(","))].join("\n");
}

async function exportRows(): Promise<Row[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<{
    session_id: number; started_at: number; name: string; duration_sec: number; exercise_name: string; muscle: string;
    kind: string; set_index: number; weight: number; reps: number; seconds: number; each: number; is_pr: number;
  }>(
    `SELECT s.id AS session_id, s.started_at, s.name, s.duration_sec, ss.exercise_name, ss.muscle, ss.kind, ss.set_index,
            ss.weight, ss.reps, ss.seconds, ss.each, ss.is_pr
     FROM session_sets ss JOIN sessions s ON s.id = ss.session_id WHERE ss.done = 1
     ORDER BY s.started_at, ss.exercise_position, ss.set_index`,
  );
  return rows.map((r) => {
    const d = new Date(r.started_at);
    const pad = (n: number) => String(n).padStart(2, "0");
    return {
      tanggal: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
      jam: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
      sesi_id: r.session_id,
      template: r.name,
      durasi_mnt: Math.round(r.duration_sec / 60),
      gerakan: r.exercise_name,
      kelompok_otot: r.muscle,
      jenis: r.kind === "time" ? "durasi" : "beban",
      set: r.set_index + 1,
      beban_kg: r.weight,
      reps: r.reps,
      detik: r.seconds,
      each: r.each ? 1 : 0,
      volume_kg: r.kind === "time" ? 0 : setVolume({ weight: r.weight, reps: r.reps, each: !!r.each }),
      pr: r.is_pr ? 1 : 0,
    };
  });
}

async function exportJsonObject() {
  const db = await getDb();
  const templates = await db.getAllAsync("SELECT * FROM templates ORDER BY position");
  const templateExercises = await db.getAllAsync("SELECT * FROM template_exercises ORDER BY template_id, position");
  const sessions = await db.getAllAsync("SELECT * FROM sessions ORDER BY started_at");
  const sets = await db.getAllAsync("SELECT * FROM session_sets WHERE done = 1 ORDER BY session_id, exercise_position, set_index");
  const settings = await db.getAllAsync("SELECT * FROM settings");
  return { app: "LiftLog", version: 1, exportedAt: new Date().toISOString(), templates, templateExercises, sessions, sets, settings };
}

export async function exportData(format: "csv" | "json"): Promise<void> {
  const stamp = new Date().toISOString().slice(0, 10);
  const content = format === "csv" ? toCsv(await exportRows()) : JSON.stringify(await exportJsonObject(), null, 2);
  const file = new File(Paths.cache, `liftlog-${stamp}.${format}`);
  if (file.exists) file.delete();
  file.create();
  file.write(content);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, {
      mimeType: format === "csv" ? "text/csv" : "application/json",
      dialogTitle: "Ekspor data LiftLog",
    });
  }
}
