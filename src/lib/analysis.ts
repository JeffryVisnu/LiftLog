import { estimate1RM, setVolume } from "./calc";
import { addDays, startOfDay, startOfWeek } from "./dates";
import type { Muscle, Session, SessionSet } from "./types";

export type Range = "8w" | "3m" | "6m";
export const RANGE_WEEKS: Record<Range, number> = { "8w": 8, "3m": 13, "6m": 26 };

const dm = (d: Date) => `${d.getDate()}/${d.getMonth() + 1}`;

/** Awal rentang: Senin, (N-1) minggu sebelum minggu berjalan. */
export function rangeStart(range: Range, now: Date): Date {
  return addDays(startOfWeek(now), -7 * (RANGE_WEEKS[range] - 1));
}

type Input = { sessions: Session[]; sets: SessionSet[] };

/** Gerakan beban dalam rentang, paling sering dulu. */
export function exerciseOptions({ sets }: Input): string[] {
  const count = new Map<string, Set<number>>();
  sets.forEach((s) => {
    if (s.kind !== "weight" || !(s.weight > 0)) return;
    if (!count.has(s.exercise_name)) count.set(s.exercise_name, new Set());
    count.get(s.exercise_name)!.add(s.session_id);
  });
  return [...count.entries()].sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0])).map(([n]) => n);
}

/** Beban teratas per sesi untuk satu gerakan + Est. 1RM terbaik. */
export function progressSeries({ sessions, sets }: Input, exercise: string) {
  const startOf = new Map(sessions.map((s) => [s.id, s.started_at]));
  const bySession = new Map<number, SessionSet[]>();
  sets.forEach((s) => {
    if (s.exercise_name !== exercise || s.kind !== "weight") return;
    if (!bySession.has(s.session_id)) bySession.set(s.session_id, []);
    bySession.get(s.session_id)!.push(s);
  });
  const points = [...bySession.entries()]
    .map(([id, ss]) => ({ t: startOf.get(id) ?? 0, top: Math.max(...ss.map((x) => x.weight)) }))
    .sort((a, b) => a.t - b.t)
    .map((p) => ({ x: dm(new Date(p.t)), y: p.top, t: p.t }));
  let best: { weight: number; reps: number; e1rm: number; t: number; each: boolean } | null = null;
  for (const [id, ss] of bySession) {
    for (const s of ss) {
      const e = estimate1RM(s.weight, s.reps);
      if (!best || e > best.e1rm) best = { weight: s.weight, reps: s.reps, e1rm: e, t: startOf.get(id) ?? 0, each: !!s.each };
    }
  }
  return { points, best };
}

export type WeekBar = { label: string; value: number; tone: "default" | "max" | "min" | "current"; start: Date };

/** Volume per minggu; minggu berjalan tidak ikut dinilai tertinggi/terendah. */
export function weeklyVolume({ sessions, sets }: Input, range: Range, now: Date): WeekBar[] {
  const first = rangeStart(range, now);
  const n = RANGE_WEEKS[range];
  const startOf = new Map(sessions.map((s) => [s.id, s.started_at]));
  const vals = new Array(n).fill(0);
  sets.forEach((s) => {
    const t = startOf.get(s.session_id);
    if (t === undefined || s.kind !== "weight") return;
    const w = Math.floor((startOfDay(t).getTime() - first.getTime()) / (7 * 86_400_000) + 1e-6);
    if (w >= 0 && w < n) vals[w] += setVolume({ weight: s.weight, reps: s.reps, each: !!s.each });
  });
  const bars: WeekBar[] = vals.map((v, i) => ({ label: dm(addDays(first, i * 7)), value: Math.round(v), tone: i === n - 1 ? "current" : "default", start: addDays(first, i * 7) }));
  const done = bars.slice(0, -1).filter((b) => b.value > 0);
  if (done.length >= 2) {
    const max = done.reduce((a, b) => (b.value > a.value ? b : a));
    const min = done.reduce((a, b) => (b.value < a.value ? b : a));
    max.tone = "max";
    min.tone = "min";
  }
  return bars;
}

/** Persentase volume per kelompok otot (dibulatkan agar total 100), terbesar dulu. Set durasi dihitung per set. */
export function muscleShare({ sets }: Pick<Input, "sets">): { muscle: Muscle; pct: number }[] {
  const vol = new Map<Muscle, number>();
  let total = 0;
  sets.forEach((s) => {
    const v = s.kind === "time" ? 0 : setVolume({ weight: s.weight, reps: s.reps, each: !!s.each });
    vol.set(s.muscle, (vol.get(s.muscle) ?? 0) + v);
    total += v;
  });
  if (total === 0) return [];
  const raw = [...vol.entries()].map(([muscle, v]) => ({ muscle, exact: (v / total) * 100 }));
  const out = raw.map((r) => ({ muscle: r.muscle, pct: Math.floor(r.exact), rem: r.exact - Math.floor(r.exact) }));
  let left = 100 - out.reduce((a, b) => a + b.pct, 0);
  [...out].sort((a, b) => b.rem - a.rem).forEach((o) => {
    if (left > 0) {
      o.pct++;
      left--;
    }
  });
  return out.filter((o) => o.pct > 0).sort((a, b) => b.pct - a.pct).map(({ muscle, pct }) => ({ muscle, pct }));
}

/** Enam minggu terakhir + minggu berjalan. 0 tidak latihan, 1 selesai, 2 PR, 3 hari ini, 4 terjadwal. */
export function consistency({ sessions, sets }: Input, scheduledDows: number[], now: Date) {
  const thisWeek = startOfWeek(now);
  const today = startOfDay(now).getTime();
  const prSessions = new Set(sets.filter((s) => s.is_pr).map((s) => s.session_id));
  const byDay = new Map<number, number>();
  sessions.forEach((s) => {
    const d = startOfDay(s.started_at).getTime();
    byDay.set(d, Math.max(byDay.get(d) ?? 0, prSessions.has(s.id) ? 2 : 1));
  });
  const weeks: { label: string; days: (0 | 1 | 2 | 3 | 4)[] }[] = [];
  for (let w = 6; w >= 0; w--) {
    const ws = addDays(thisWeek, -7 * w);
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = addDays(ws, i);
      const t = d.getTime();
      const done = byDay.get(t);
      if (done) return done as 1 | 2;
      if (t === today) return 3;
      if (t > today && scheduledDows.includes(d.getDay())) return 4;
      return 0;
    });
    weeks.push({ label: `${ws.getDate()} ${["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"][ws.getMonth()]}`, days });
  }
  return weeks;
}

/** PR terakhir per gerakan, terbaru di atas. */
export function prList({ sessions, sets }: Input) {
  const startOf = new Map(sessions.map((s) => [s.id, s.started_at]));
  const latest = new Map<string, SessionSet & { t: number }>();
  sets.forEach((s) => {
    if (!s.is_pr) return;
    const t = startOf.get(s.session_id) ?? 0;
    const cur = latest.get(s.exercise_name);
    if (!cur || t > cur.t) latest.set(s.exercise_name, { ...s, t });
  });
  return [...latest.values()].sort((a, b) => b.t - a.t).map((s) => ({ ...s, e1rm: estimate1RM(s.weight, s.reps) }));
}
