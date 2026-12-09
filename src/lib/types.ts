export type Muscle = "kaki" | "dada" | "punggung" | "bahu" | "lengan" | "core";
export type ExerciseKind = "weight" | "time";

export const MUSCLE_LABEL: Record<Muscle, string> = {
  kaki: "Kaki",
  dada: "Dada",
  punggung: "Punggung",
  bahu: "Bahu",
  lengan: "Lengan",
  core: "Core",
};

export const MUSCLE_COLOR = {
  kaki: "chart-1",
  dada: "chart-2",
  punggung: "chart-3",
  bahu: "chart-4",
  lengan: "chart-5",
  core: "chart-6",
} as const;

export type Template = { id: number; name: string; dow: number | null; position: number };

export type TemplateExercise = {
  id: number;
  template_id: number;
  position: number;
  name: string;
  kind: ExerciseKind;
  muscle: Muscle;
  default_sets: number;
  default_weight: number;
  default_seconds: number;
  each: number;
  eachable: number;
};

export type Session = { id: number; template_id: number | null; name: string; started_at: number; duration_sec: number };

export type SessionSet = {
  id: number;
  session_id: number;
  exercise_name: string;
  exercise_position: number;
  muscle: Muscle;
  kind: ExerciseKind;
  set_index: number;
  weight: number;
  reps: number;
  seconds: number;
  each: number;
  done: number;
  is_pr: number;
};
