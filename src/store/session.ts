import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { CardSet } from "../components/ExerciseCard";
import type { ExerciseKind, Muscle } from "../lib/types";
import { listTemplateExercises, getTemplate } from "../db/templates";
import { lastSetsFor, saveSession } from "../db/sessions";
import { previousText } from "../lib/summary";
import { fmtNum, parseNum } from "../lib/format";

export type LiveExercise = {
  name: string;
  muscle: Muscle;
  kind: ExerciseKind;
  eachable: boolean;
  each: boolean;
  previous: string | null;
  sets: CardSet[];
};

export type LiveSession = {
  templateId: number | null;
  name: string;
  startedAt: number;
  exercises: LiveExercise[];
  openIndex: number;
};

type State = {
  active: LiveSession | null;
  hydrated: boolean;
  start: (templateId: number) => Promise<void>;
  setOpen: (i: number) => void;
  toggleEach: (ei: number) => void;
  changeSet: (ei: number, si: number, patch: Partial<CardSet>) => void;
  /** Kembalikan true bila set sekarang dicentang. */
  toggleSet: (ei: number, si: number) => boolean;
  addSet: (ei: number) => void;
  removeSet: (ei: number, si: number) => CardSet | null;
  insertSet: (ei: number, si: number, set: CardSet) => void;
  addExercise: (e: Omit<LiveExercise, "sets" | "previous"> & { defaultSets: number; defaultSeconds: number }) => Promise<void>;
  discard: () => LiveSession | null;
  restore: (s: LiveSession) => void;
  finish: () => Promise<number>;
};

const blankSet = (): CardSet => ({ weight: "", reps: "", seconds: "", done: false, prefilled: false });

/** Isi set dari sesi lalu (nilai acuan, ditandai prefilled). */
async function buildExercise(e: { name: string; muscle: Muscle; kind: ExerciseKind; eachable: boolean; each: boolean; defaultSets: number }): Promise<LiveExercise> {
  const prev = await lastSetsFor(e.name);
  const n = Math.max(1, e.defaultSets);
  const sets: CardSet[] = [];
  for (let i = 0; i < n; i++) {
    const p = prev[Math.min(i, prev.length - 1)];
    sets.push(
      p
        ? {
            weight: p.weight > 0 ? fmtNum(p.weight, 2) : "",
            reps: p.reps > 0 ? String(p.reps) : "",
            seconds: p.seconds > 0 ? String(p.seconds) : "",
            done: false,
            prefilled: true,
          }
        : blankSet(),
    );
  }
  return {
    name: e.name,
    muscle: e.muscle,
    kind: e.kind,
    eachable: e.eachable && e.kind === "weight",
    each: prev.length ? !!prev[0].each : e.each,
    previous: previousText(prev),
    sets,
  };
}

const isComplete = (ex: LiveExercise) => ex.sets.length > 0 && ex.sets.every((s) => s.done);

export const useSession = create<State>()(
  persist(
    (set, get) => {
      const update = (fn: (s: LiveSession) => LiveSession) => {
        const a = get().active;
        if (a) set({ active: fn(a) });
      };
      const updateEx = (ei: number, fn: (e: LiveExercise) => LiveExercise) =>
        update((s) => ({ ...s, exercises: s.exercises.map((e, i) => (i === ei ? fn(e) : e)) }));

      return {
        active: null,
        hydrated: false,

        start: async (templateId) => {
          const t = await getTemplate(templateId);
          const rows = await listTemplateExercises(templateId);
          const exercises = await Promise.all(
            rows.map((r) =>
              buildExercise({ name: r.name, muscle: r.muscle, kind: r.kind, eachable: !!r.eachable, each: !!r.each, defaultSets: r.default_sets }),
            ),
          );
          set({ active: { templateId, name: t?.name ?? "Latihan", startedAt: Date.now(), exercises, openIndex: 0 } });
        },

        setOpen: (i) => update((s) => ({ ...s, openIndex: s.openIndex === i ? -1 : i })),

        toggleEach: (ei) => updateEx(ei, (e) => ({ ...e, each: !e.each })),

        changeSet: (ei, si, patch) => updateEx(ei, (e) => ({ ...e, sets: e.sets.map((x, i) => (i === si ? { ...x, ...patch } : x)) })),

        toggleSet: (ei, si) => {
          const a = get().active;
          if (!a) return false;
          const nowDone = !a.exercises[ei].sets[si].done;
          const exercises = a.exercises.map((e, i) =>
            i === ei ? { ...e, sets: e.sets.map((x, j) => (j === si ? { ...x, done: nowDone, prefilled: false } : x)) } : e,
          );
          let openIndex = a.openIndex;
          // Mencentang set terakhir menutup kartu dan membuka gerakan berikutnya yang belum selesai.
          if (nowDone && isComplete(exercises[ei])) {
            const next = exercises.findIndex((e, i) => i > ei && !isComplete(e));
            const any = next >= 0 ? next : exercises.findIndex((e) => !isComplete(e));
            openIndex = any;
          }
          set({ active: { ...a, exercises, openIndex } });
          return nowDone;
        },

        addSet: (ei) =>
          updateEx(ei, (e) => {
            const last = e.sets[e.sets.length - 1];
            const copy: CardSet = last ? { weight: last.weight, reps: last.reps, seconds: last.seconds, done: false, prefilled: true } : blankSet();
            return { ...e, sets: [...e.sets, copy] };
          }),

        removeSet: (ei, si) => {
          const a = get().active;
          const removed = a?.exercises[ei]?.sets[si] ?? null;
          if (removed) updateEx(ei, (e) => ({ ...e, sets: e.sets.filter((_, i) => i !== si) }));
          return removed;
        },

        insertSet: (ei, si, s) => updateEx(ei, (e) => ({ ...e, sets: [...e.sets.slice(0, si), s, ...e.sets.slice(si)] })),

        addExercise: async (e) => {
          const ex = await buildExercise({ ...e });
          if (e.kind === "time" && !ex.previous) ex.sets = ex.sets.map((s) => ({ ...s, seconds: String(e.defaultSeconds || 60), prefilled: true }));
          update((s) => ({ ...s, exercises: [...s.exercises, ex], openIndex: s.exercises.length }));
        },

        discard: () => {
          const a = get().active;
          set({ active: null });
          return a;
        },

        restore: (s) => set({ active: s }),

        finish: async () => {
          const a = get().active;
          if (!a) throw new Error("Tidak ada sesi berjalan");
          const exercises = a.exercises.map((e) => ({
            name: e.name,
            muscle: e.muscle,
            kind: e.kind,
            each: e.each && e.eachable,
            sets: e.sets
              .filter((s) => s.done)
              .map((s) => {
                const w = parseNum(s.weight);
                const r = parseInt(s.reps, 10);
                const sec = parseInt(s.seconds, 10);
                return { weight: isNaN(w) ? 0 : w, reps: isNaN(r) ? 0 : r, seconds: isNaN(sec) ? 0 : sec };
              }),
          }));
          const id = await saveSession({
            templateId: a.templateId,
            name: a.name,
            startedAt: a.startedAt,
            durationSec: Math.round((Date.now() - a.startedAt) / 1000),
            exercises,
          });
          set({ active: null });
          return id;
        },
      };
    },
    {
      name: "liftlog-active-session",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ active: s.active }),
      onRehydrateStorage: () => () => useSession.setState({ hydrated: true }),
    },
  ),
);

/** Apakah set ini bisa dicentang (punya reps/detik)? */
export function setIsValid(kind: ExerciseKind, s: CardSet): boolean {
  if (kind === "time") return parseInt(s.seconds, 10) > 0;
  const r = parseInt(s.reps, 10);
  const w = s.weight.trim() === "" ? 0 : parseNum(s.weight);
  return r > 0 && !isNaN(w);
}
