import { describe, it, expect } from "@jest/globals";
import { weeklyVolume, muscleShare, prList, consistency, progressSeries } from "../analysis";
import type { Session, SessionSet } from "../types";

const NOW = new Date(2026, 11, 9, 12); // Rab, 9 Des 2026
let sid = 0;
function mk(date: Date, sets: Partial<SessionSet>[]): { s: Session; sets: SessionSet[] } {
  const id = ++sid;
  return {
    s: { id, template_id: 1, name: "x", started_at: date.getTime(), duration_sec: 3600 },
    sets: sets.map((x, i) => ({
      id: id * 100 + i, session_id: id, exercise_name: "Flat DB Press", exercise_position: 0, muscle: "dada", kind: "weight",
      set_index: i, weight: 10, reps: 10, seconds: 0, each: 0, done: 1, is_pr: 0, ...x,
    })) as SessionSet[],
  };
}

const a = mk(new Date(2026, 10, 23, 18), [{ weight: 15, reps: 10 }]);
const b = mk(new Date(2026, 10, 30, 18), [{ weight: 15, reps: 10, each: 1 }, { muscle: "kaki", exercise_name: "Calf Raise", weight: 100, reps: 15, is_pr: 1 }]);
const c = mk(new Date(2026, 11, 7, 18), [{ weight: 17.5, reps: 8, is_pr: 1 }]);
const input = { sessions: [a.s, b.s, c.s], sets: [...a.sets, ...b.sets, ...c.sets] };

describe("analisis", () => {
  it("volume per minggu: minggu berjalan terakhir dan bukan tertinggi/terendah", () => {
    const bars = weeklyVolume(input, "8w", NOW);
    expect(bars).toHaveLength(8);
    expect(bars[7]).toMatchObject({ label: "7/12", value: 140, tone: "current" });
    expect(bars[6]).toMatchObject({ label: "30/11", value: 300 + 1500, tone: "max" });
    expect(bars[5]).toMatchObject({ label: "23/11", value: 150, tone: "min" });
  });
  it("persentase otot berjumlah 100 dan terurut", () => {
    const share = muscleShare(input);
    expect(share.reduce((s, x) => s + x.pct, 0)).toBe(100);
    expect(share[0].muscle).toBe("kaki");
  });
  it("daftar PR per gerakan, terbaru di atas", () => {
    const l = prList(input);
    expect(l.map((x) => x.exercise_name)).toEqual(["Flat DB Press", "Calf Raise"]);
    expect(l[0].e1rm).toBeCloseTo(22.17, 2);
  });
  it("konsistensi: 7 baris, hari ini dan PR ditandai", () => {
    const g = consistency(input, [1, 3, 5], NOW);
    expect(g).toHaveLength(7);
    const cur = g[6];
    expect(cur.label).toBe("7 Des");
    expect(cur.days).toEqual([2, 0, 3, 0, 4, 0, 0]);
  });
  it("progres: beban teratas per sesi", () => {
    const p = progressSeries(input, "Flat DB Press");
    expect(p.points.map((x) => x.y)).toEqual([15, 15, 17.5]);
    expect(p.best?.weight).toBe(17.5);
  });
});
