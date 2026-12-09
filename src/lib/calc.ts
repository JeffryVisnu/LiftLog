// Perhitungan inti (DESIGN.md > Isi dan bahasa, PRBadge). Murni, tanpa dependensi RN.

export type SetLike = { weight: number; reps: number; each?: boolean; done?: boolean };

/** Volume satu set: beban × reps; Each dikali 2. */
export function setVolume(s: { weight: number; reps: number; each?: boolean }): number {
  if (!(s.weight > 0) || !(s.reps > 0)) return 0;
  return s.weight * s.reps * (s.each ? 2 : 1);
}

/** Total volume; hanya set yang sudah dicentang (done !== false) dihitung. */
export function totalVolume(sets: SetLike[]): number {
  return sets.reduce((sum, s) => (s.done === false ? sum : sum + setVolume(s)), 0);
}

/** Est. 1RM (Epley): beban × (1 + reps / 30). Satu rep = beban itu sendiri. */
export function estimate1RM(weight: number, reps: number): number {
  if (!(weight > 0) || !(reps > 0)) return 0;
  return weight * (1 + reps / 30);
}

export type PRSet = { weight: number; reps: number };

/**
 * Apakah `candidate` PR baru dibanding set-set sebelumnya?
 * PR bila: beban lebih tinggi pada reps yang sama atau lebih, ATAU Est. 1RM lebih
 * tinggi dari semua set sebelumnya. Tanpa riwayat sebelumnya, bukan PR
 * (sesi pertama hanya menjadi acuan).
 */
export function isPR(candidate: PRSet, previous: PRSet[]): boolean {
  if (!(candidate.weight > 0) || !(candidate.reps > 0)) return false;
  if (previous.length === 0) return false;
  const c1rm = estimate1RM(candidate.weight, candidate.reps);
  const best1rm = Math.max(...previous.map((p) => estimate1RM(p.weight, p.reps)));
  if (c1rm > best1rm + 1e-9) return true;
  // Beban lebih tinggi daripada semua set sebelumnya yang repsnya <= candidate.
  const comparable = previous.filter((p) => p.reps <= candidate.reps);
  if (comparable.length > 0) {
    const bestWeight = Math.max(...comparable.map((p) => p.weight));
    if (candidate.weight > bestWeight + 1e-9) return true;
  }
  return false;
}

/**
 * Tandai set mana saja dalam satu gerakan yang PR. Set di dalam sesi yang sama
 * hanya diperhitungkan sekali: hanya set terbaik (Est. 1RM tertinggi) yang menjadi PR.
 */
export function detectSessionPR(sets: PRSet[], previous: PRSet[]): number | null {
  let bestIdx: number | null = null;
  let best = -Infinity;
  sets.forEach((s, i) => {
    if (isPR(s, previous)) {
      const v = estimate1RM(s.weight, s.reps);
      if (v > best) {
        best = v;
        bestIdx = i;
      }
    }
  });
  return bestIdx;
}
