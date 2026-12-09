import { setVolume } from "./calc";
import { fmtNum } from "./format";
import type { ExerciseKind, SessionSet } from "./types";

/** Volume sesi dengan aturan Each. */
export const sessionVolume = (sets: Pick<SessionSet, "weight" | "reps" | "each" | "kind">[]) =>
  sets.reduce((a, s) => (s.kind === "time" ? a : a + setVolume({ weight: s.weight, reps: s.reps, each: !!s.each })), 0);

/** Kelompokkan set per gerakan dengan urutan asli. */
export function groupByExercise<T extends Pick<SessionSet, "exercise_name" | "exercise_position">>(sets: T[]): { name: string; sets: T[] }[] {
  const map = new Map<string, T[]>();
  [...sets].sort((a, b) => a.exercise_position - b.exercise_position).forEach((s) => {
    if (!map.has(s.exercise_name)) map.set(s.exercise_name, []);
    map.get(s.exercise_name)!.push(s);
  });
  return [...map.entries()].map(([name, s]) => ({ name, sets: s }));
}

/**
 * Teks acuan sesi lalu: "30 kg × 10, 10, 8"; beban berubah: "10 kg × 13, 8 · 13 kg × 10";
 * Each: "15 kg each × 10, 10, 8"; durasi: "60, 60, 45 dtk".
 */
export function previousText(sets: { weight: number; reps: number; seconds: number; each: number | boolean; kind: ExerciseKind }[]): string | null {
  if (sets.length === 0) return null;
  if (sets[0].kind === "time") return `${sets.map((s) => s.seconds).join(", ")} dtk`;
  const each = sets.some((s) => !!s.each);
  const runs: { w: number; reps: number[] }[] = [];
  for (const s of sets) {
    const last = runs[runs.length - 1];
    if (last && last.w === s.weight) last.reps.push(s.reps);
    else runs.push({ w: s.weight, reps: [s.reps] });
  }
  return runs.map((r) => `${fmtNum(r.w)} kg${each ? " each" : ""} × ${r.reps.join(", ")}`).join(" · ");
}

/** "35 × 10, 35 × 9" untuk detail riwayat: beban × reps berurutan. */
export function setsInline(sets: { weight: number; reps: number; seconds: number; kind: ExerciseKind }[]): string {
  return sets.map((s) => (s.kind === "time" ? `${s.seconds} dtk` : `${fmtNum(s.weight)} × ${s.reps}`)).join(" · ");
}
