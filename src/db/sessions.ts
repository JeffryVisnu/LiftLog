import { getDb } from "./index";
import { detectSessionPR } from "../lib/calc";
import type { ExerciseKind, Muscle, Session, SessionSet } from "../lib/types";

/** Set dari sesi terakhir yang memuat gerakan ini (urut set_index). */
export async function lastSetsFor(name: string): Promise<SessionSet[]> {
  const db = await getDb();
  const s = await db.getFirstAsync<{ session_id: number }>(
    `SELECT ss.session_id FROM session_sets ss JOIN sessions s ON s.id = ss.session_id
     WHERE ss.exercise_name = ? AND ss.done = 1 ORDER BY s.started_at DESC LIMIT 1`,
    name,
  );
  if (!s) return [];
  return db.getAllAsync<SessionSet>("SELECT * FROM session_sets WHERE session_id = ? AND exercise_name = ? ORDER BY set_index", s.session_id, name);
}

export type SaveExercise = {
  name: string;
  muscle: Muscle;
  kind: ExerciseKind;
  each: boolean;
  sets: { weight: number; reps: number; seconds: number }[];
};

/** Simpan sesi (hanya set yang dicentang) dan tandai PR. Kembalikan id sesi. */
export async function saveSession(input: { templateId: number | null; name: string; startedAt: number; durationSec: number; exercises: SaveExercise[] }): Promise<number> {
  const db = await getDb();
  let sessionId = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      "INSERT INTO sessions(template_id, name, started_at, duration_sec) VALUES(?,?,?,?)",
      input.templateId, input.name, input.startedAt, input.durationSec,
    );
    sessionId = r.lastInsertRowId;
    let pos = 0;
    for (const ex of input.exercises) {
      if (ex.sets.length === 0) continue;
      let prIdx: number | null = null;
      if (ex.kind === "weight") {
        const prev = await db.getAllAsync<{ weight: number; reps: number }>(
          `SELECT ss.weight, ss.reps FROM session_sets ss JOIN sessions s ON s.id = ss.session_id
           WHERE ss.exercise_name = ? AND ss.done = 1 AND ss.kind = 'weight' AND s.started_at < ? AND ss.session_id <> ?`,
          ex.name, input.startedAt, sessionId,
        );
        prIdx = detectSessionPR(ex.sets, prev);
      }
      for (let i = 0; i < ex.sets.length; i++) {
        const s = ex.sets[i];
        await db.runAsync(
          `INSERT INTO session_sets(session_id, exercise_name, exercise_position, muscle, kind, set_index, weight, reps, seconds, each, done, is_pr)
           VALUES(?,?,?,?,?,?,?,?,?,?,1,?)`,
          sessionId, ex.name, pos, ex.muscle, ex.kind, i, s.weight, s.reps, s.seconds, ex.each ? 1 : 0, prIdx === i ? 1 : 0,
        );
      }
      pos++;
    }
  });
  return sessionId;
}

export async function getSession(id: number): Promise<{ session: Session; sets: SessionSet[] } | null> {
  const db = await getDb();
  const session = await db.getFirstAsync<Session>("SELECT * FROM sessions WHERE id = ?", id);
  if (!session) return null;
  const sets = await db.getAllAsync<SessionSet>("SELECT * FROM session_sets WHERE session_id = ? ORDER BY exercise_position, set_index", id);
  return { session, sets };
}

export async function deleteSession(id: number) {
  const db = await getDb();
  await db.runAsync("DELETE FROM session_sets WHERE session_id = ?", id);
  await db.runAsync("DELETE FROM sessions WHERE id = ?", id);
}

/** Semua sesi + set dalam rentang waktu (ms). */
export async function sessionsBetween(from: number, to: number): Promise<{ sessions: Session[]; sets: SessionSet[] }> {
  const db = await getDb();
  const sessions = await db.getAllAsync<Session>("SELECT * FROM sessions WHERE started_at >= ? AND started_at < ? ORDER BY started_at DESC", from, to);
  const sets = await db.getAllAsync<SessionSet>(
    `SELECT ss.* FROM session_sets ss JOIN sessions s ON s.id = ss.session_id
     WHERE s.started_at >= ? AND s.started_at < ? AND ss.done = 1 ORDER BY ss.session_id, ss.exercise_position, ss.set_index`,
    from, to,
  );
  return { sessions, sets };
}

export const allSessions = () => sessionsBetween(0, Number.MAX_SAFE_INTEGER);
