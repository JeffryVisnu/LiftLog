import type { ExerciseKind, Muscle } from "../lib/types";

// Sumber: docs/DESIGN.md > Data Contoh > Template
export type SeedExercise = {
  name: string;
  muscle: Muscle;
  kind?: ExerciseKind;
  weight?: number;
  seconds?: number;
  each?: boolean;
  eachable: boolean;
};
export type SeedTemplate = { name: string; dow: number; exercises: SeedExercise[] };

export const SEED_TEMPLATES: SeedTemplate[] = [
  {
    name: "Chest + Tricep + Shoulder",
    dow: 1,
    exercises: [
      { name: "Incline DB Press", muscle: "dada", weight: 15, each: true, eachable: true },
      { name: "Flat DB Press", muscle: "dada", weight: 15, each: true, eachable: true },
      { name: "Shoulder Press", muscle: "bahu", weight: 30, eachable: false },
      { name: "Pec Deck", muscle: "dada", weight: 37.5, eachable: false },
      { name: "Lateral Raise", muscle: "bahu", weight: 7.5, each: true, eachable: true },
      { name: "Straight Tricep Pushdown", muscle: "lengan", weight: 40, eachable: false },
      { name: "Plank", muscle: "core", kind: "time", seconds: 60, eachable: false },
    ],
  },
  {
    name: "Leg + Abs",
    dow: 3,
    exercises: [
      { name: "Barbell Squat", muscle: "kaki", weight: 30, each: true, eachable: true },
      { name: "Single Leg RDL", muscle: "kaki", weight: 17.5, each: true, eachable: true },
      { name: "Bulgarian Split Squat", muscle: "kaki", weight: 10, each: true, eachable: true },
      { name: "Leg Curl", muscle: "kaki", weight: 40, eachable: false },
      { name: "Leg Extension", muscle: "kaki", weight: 50, eachable: false },
      { name: "Hip Abduction", muscle: "kaki", weight: 70, eachable: false },
      { name: "Calf Raise", muscle: "kaki", weight: 100, eachable: false },
      { name: "Abdominal Machine", muscle: "core", weight: 15, eachable: false },
    ],
  },
  {
    name: "Back + Biceps",
    dow: 5,
    exercises: [
      { name: "Lat Pulldown", muscle: "punggung", weight: 35, eachable: false },
      { name: "Cable Row", muscle: "punggung", weight: 20, eachable: false },
      { name: "Face Pull", muscle: "punggung", weight: 25, eachable: false },
      { name: "Rear Delt Fly", muscle: "punggung", weight: 25, eachable: false },
      { name: "Hammer Curl", muscle: "lengan", weight: 10, eachable: true },
      { name: "Forearm Curl", muscle: "lengan", weight: 17.5, each: true, eachable: true },
      { name: "Side Plank", muscle: "core", kind: "time", seconds: 60, eachable: false },
    ],
  },
];

/** Katalog gerakan (untuk pencarian "Tambah Gerakan"). */
export const EXERCISE_CATALOG: { name: string; muscle: Muscle; kind: ExerciseKind; eachable: boolean }[] = [
  ...SEED_TEMPLATES.flatMap((t) =>
    t.exercises.map((e) => ({ name: e.name, muscle: e.muscle, kind: (e.kind ?? "weight") as ExerciseKind, eachable: e.eachable })),
  ),
];
