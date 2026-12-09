import type { SQLiteDatabase } from "expo-sqlite";
import { setVolume } from "../lib/calc";
import { SEED_TEMPLATES, type SeedExercise } from "./seedData";

type GenSet = { weight: number; reps: number; seconds: number; each: boolean; pinned: boolean; pr: boolean };
type GenExercise = { ex: SeedExercise; sets: GenSet[]; eachOverride?: boolean };

const DAY = 86_400_000;
const PR_TRACKED = ["Flat DB Press", "Shoulder Press", "Lat Pulldown", "Calf Raise"];

// Volume per minggu (DESIGN.md > Analisis), mulai Senin 8 minggu lalu. Minggu terakhir = berjalan.
const WEEK_VOLUMES = [23150, 24800, 26420, 28910, 25640, 19870, 24232, 6420];
// Sesi yang volumenya disebut eksplisit di Data Contoh (minggu ke-6 dan ke-7).
const FIXED = { chest6: 6050, leg6: 14380, back6: 3802, chest7: 6420 };

function mondayOfThisWeek(now: Date): Date {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const dow = d.getDay(); // 0=Min
  d.setDate(d.getDate() - ((dow + 6) % 7));
  return d;
}

function baseSets(ex: SeedExercise, weight: number, reps: number[]): GenSet[] {
  if (ex.kind === "time") {
    return [0, 1, 2].map(() => ({ weight: 0, reps: 0, seconds: ex.seconds ?? 60, each: false, pinned: true, pr: false }));
  }
  return reps.map((r) => ({ weight, reps: r, seconds: 0, each: !!ex.each, pinned: false, pr: false }));
}

const vol = (exs: GenExercise[]) => exs.reduce((a, e) => a + e.sets.reduce((s, x) => s + setVolume(x), 0), 0);

/** Sesuaikan reps (5..20) sampai volume mendekati target, tanpa menyentuh set yang dikunci. */
function fitVolume(exs: GenExercise[], target: number) {
  const free = exs.flatMap((e) => e.sets).filter((s) => !s.pinned && s.weight > 0);
  for (let i = 0; i < 800; i++) {
    const diff = target - vol(exs);
    if (diff === 0) return;
    let best: { s: GenSet; d: number } | null = null;
    let bestErr = Math.abs(diff);
    for (const s of free) {
      const unit = setVolume({ weight: s.weight, reps: 1, each: s.each });
      for (const d of [1, -1]) {
        const nr = s.reps + d;
        if (nr < 5 || nr > 20) continue;
        const err = Math.abs(diff - d * unit);
        if (err < bestErr - 1e-9) {
          bestErr = err;
          best = { s, d };
        }
      }
    }
    if (!best) return;
    best.s.reps += best.d;
  }
}

function buildSession(templateIdx: number, week: number): GenExercise[] {
  const t = SEED_TEMPLATES[templateIdx];
  return t.exercises.map((ex) => {
    let weight = ex.weight ?? 0;
    let reps = [10, 10, 8];
    // Progres yang menghasilkan PR di Data Contoh
    if (ex.name === "Flat DB Press") {
      weight = [12.5, 12.5, 15, 15, 15, 15, 15, 17.5][week];
      if (week === 7) reps = [8, 7, 6];
    }
    if (ex.name === "Shoulder Press") {
      if (week < 5) weight = 27.5;
      else if (week === 5) {
        weight = 32.5;
        reps = [6, 5, 5];
      } else {
        reps = [8, 8, 6];
      }
    }
    if (ex.name === "Lat Pulldown") weight = week <= 5 ? 30 : 35;
    if (ex.name === "Calf Raise") {
      weight = week <= 5 ? 90 : 100;
      reps = week === 6 ? [15, 14, 12] : [15, 15, 12];
    }
    const g: GenExercise = { ex, sets: baseSets(ex, weight, reps) };
    // Gerakan dengan PR di Data Contoh tidak diubah oleh penyesuaian volume.
    if (PR_TRACKED.includes(ex.name)) g.sets.forEach((s) => (s.pinned = true));
    // PR bertanda eksplisit (sama persis dengan Data Contoh)
    const pr = (cond: boolean) => cond && (g.sets[0].pr = true);
    pr(ex.name === "Flat DB Press" && week === 7);
    pr(ex.name === "Shoulder Press" && week === 5);
    pr(ex.name === "Calf Raise" && week === 6);
    pr(ex.name === "Lat Pulldown" && week === 6);
    return g;
  });
}

/** Sesi Back + Biceps 4 Des persis seperti tabel Recap di Data Contoh. */
function recapBack(): GenExercise[] {
  const t = SEED_TEMPLATES[2].exercises;
  const f = (n: string) => t.find((e) => e.name === n)!;
  const mk = (ex: SeedExercise, rows: [number, number][], eachOverride = false): GenExercise => ({
    ex,
    eachOverride,
    sets: rows.map(([r, w]) => ({ weight: w, reps: r, seconds: 0, each: eachOverride, pinned: true, pr: false })),
  });
  const lat = mk(f("Lat Pulldown"), [[10, 35], [9, 35], [9, 35]]);
  lat.sets[0].pr = true;
  return [
    lat,
    mk(f("Cable Row"), [[7, 20], [6, 20], [5, 20]]),
    mk(f("Rear Delt Fly"), [[10, 20], [15, 20]]),
    mk(f("Face Pull"), [[10, 25], [8, 25], [8, 25], [8, 25]]),
    // Tabel Recap memakai volume tanpa Each (3.802 kg), jadi Hammer dan Forearm dicatat tanpa Each.
    mk(f("Hammer Curl"), [[13, 10], [8, 10], [7, 10], [10, 13], [10, 13], [9, 13]]),
    mk(f("Forearm Curl"), [[9, 17.5], [10, 17.5], [7, 17.5]]),
  ];
}

export async function seedIfEmpty(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ n: number }>("SELECT COUNT(*) AS n FROM templates");
  if (row && row.n > 0) return;

  const monday = mondayOfThisWeek(new Date());
  await db.withTransactionAsync(async () => {
    const templateIds: number[] = [];
    for (let ti = 0; ti < SEED_TEMPLATES.length; ti++) {
      const t = SEED_TEMPLATES[ti];
      const r = await db.runAsync("INSERT INTO templates(name, dow, position) VALUES(?,?,?)", t.name, t.dow, ti);
      templateIds.push(r.lastInsertRowId);
      for (let i = 0; i < t.exercises.length; i++) {
        const e = t.exercises[i];
        await db.runAsync(
          `INSERT INTO template_exercises(template_id, position, name, kind, muscle, default_sets, default_weight, default_seconds, each, eachable)
           VALUES(?,?,?,?,?,?,?,?,?,?)`,
          r.lastInsertRowId, i, e.name, e.kind ?? "weight", e.muscle, 3, e.weight ?? 0, e.seconds ?? 0, e.each ? 1 : 0, e.eachable ? 1 : 0,
        );
      }
    }

    // Riwayat 8 minggu: Sen (Chest), Rab (Leg), Jum (Back). Minggu berjalan hanya Senin.
    for (let w = 0; w < 8; w++) {
      const weekStart = new Date(monday.getTime() - (7 - w) * 7 * DAY);
      const days = w === 7 ? [0] : [0, 2, 4];
      const built = days.map((offset) => {
        const idx = offset === 0 ? 0 : offset === 2 ? 1 : 2;
        const exs = w === 6 && idx === 2 ? recapBack() : buildSession(idx, w);
        return { offset, idx, exs };
      });

      // Target volume
      if (w === 6) {
        fitVolume(built[0].exs, FIXED.chest6);
        fitVolume(built[1].exs, FIXED.leg6);
      } else if (w === 7) {
        fitVolume(built[0].exs, FIXED.chest7);
      } else {
        const naturals = built.map((b) => vol(b.exs));
        const sum = naturals.reduce((a, b) => a + b, 0);
        built.forEach((b, i) => fitVolume(b.exs, Math.round((WEEK_VOLUMES[w] * naturals[i]) / sum)));
      }

      for (const b of built) {
        const start = new Date(weekStart.getTime() + b.offset * DAY);
        const [hh, mm] = b.idx === 2 ? [9, 44] : b.idx === 1 ? [17, 45] : [18, 10];
        start.setHours(hh, mm, 0, 0);
        const duration = b.idx === 2 ? (w === 6 ? 4921 : 4800) : b.idx === 1 ? 4260 : 3720;
        const sr = await db.runAsync(
          "INSERT INTO sessions(template_id, name, started_at, duration_sec) VALUES(?,?,?,?)",
          templateIds[b.idx], SEED_TEMPLATES[b.idx].name, start.getTime(), duration,
        );
        for (let ei = 0; ei < b.exs.length; ei++) {
          const g = b.exs[ei];
          for (let si = 0; si < g.sets.length; si++) {
            const s = g.sets[si];
            await db.runAsync(
              `INSERT INTO session_sets(session_id, exercise_name, exercise_position, muscle, kind, set_index, weight, reps, seconds, each, done, is_pr)
               VALUES(?,?,?,?,?,?,?,?,?,?,1,?)`,
              sr.lastInsertRowId, g.ex.name, ei, g.ex.muscle, g.ex.kind ?? "weight", si, s.weight, s.reps, s.seconds, s.each ? 1 : 0, s.pr ? 1 : 0,
            );
          }
        }
      }
    }

    const defaults: [string, string][] = [
      ["unit", "kg"],
      ["reminder_on", "0"],
      ["reminder_time", "17:30"],
      ["auto_rest", "0"],
      ["rest_seconds", "90"],
    ];
    for (const [k, v] of defaults) await db.runAsync("INSERT OR IGNORE INTO settings(key, value) VALUES(?,?)", k, v);
  });
}
