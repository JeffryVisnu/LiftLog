import { describe, it, expect } from "@jest/globals";
import { seedIfEmpty } from "../seed";
import { setVolume } from "../../lib/calc";

type Row = Record<string, any>;

/** Database tiruan yang hanya mencatat INSERT dari seed. */
function fakeDb() {
  const tables: Record<string, Row[]> = { templates: [], template_exercises: [], sessions: [], session_sets: [], settings: [] };
  let id = 0;
  const cols: Record<string, string[]> = {
    sessions: ["template_id", "name", "started_at", "duration_sec"],
    session_sets: ["session_id", "exercise_name", "exercise_position", "muscle", "kind", "set_index", "weight", "reps", "seconds", "each", "is_pr"],
  };
  return {
    tables,
    getFirstAsync: async () => ({ n: 0 }),
    withTransactionAsync: async (fn: () => Promise<void>) => fn(),
    runAsync: async (sql: string, ...args: any[]) => {
      const t = /INSERT (?:OR IGNORE )?INTO (\w+)/.exec(sql)![1];
      const row: Row = { id: ++id };
      (cols[t] ?? []).forEach((c, i) => (row[c] = args[i]));
      tables[t].push(row);
      return { lastInsertRowId: id, changes: 1 };
    },
  };
}

describe("seed", () => {
  it("volume per minggu dan sesi sesuai Data Contoh", async () => {
    const db = fakeDb();
    await seedIfEmpty(db as any);
    expect(db.tables.templates).toHaveLength(3);
    expect(db.tables.template_exercises).toHaveLength(22);
    expect(db.tables.sessions).toHaveLength(22);

    const volBySession = new Map<number, number>();
    for (const s of db.tables.session_sets) {
      volBySession.set(s.session_id, (volBySession.get(s.session_id) ?? 0) + setVolume({ weight: s.weight, reps: s.reps, each: !!s.each }));
    }
    const sessions = [...db.tables.sessions].sort((a, b) => a.started_at - b.started_at);
    const vols = sessions.map((s) => volBySession.get(s.id) ?? 0);
    // Empat sesi terbaru: 30 Nov, 2 Des, 4 Des, 7 Des
    expect(vols.slice(-4)).toEqual([6050, 14380, 3802, 6420]);

    // Volume per minggu (3 sesi/minggu, minggu terakhir 1 sesi)
    const weeks: number[] = [];
    for (let w = 0; w < 7; w++) weeks.push(vols.slice(w * 3, w * 3 + 3).reduce((a, b) => a + b, 0));
    weeks.push(vols[21]);
    const target = [23150, 24800, 26420, 28910, 25640, 19870, 24232, 6420];
    weeks.forEach((v, i) => expect(Math.abs(v - target[i])).toBeLessThanOrEqual(20));

    const prs = db.tables.session_sets.filter((s) => s.is_pr).map((s) => `${s.exercise_name} ${s.weight}x${s.reps}`);
    expect(prs.sort()).toEqual(["Calf Raise 100x15", "Flat DB Press 17.5x8", "Lat Pulldown 35x10", "Shoulder Press 32.5x6"]);
  });
});
