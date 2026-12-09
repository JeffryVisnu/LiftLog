import { fmtNum } from "./format";
import { DAYS_SHORT } from "./format";

/** "3 set · 15 kg each", "3 set · 37,5 kg", "3 × 60 dtk" */
export function exerciseDetail(e: { kind: string; default_sets: number; default_weight: number; default_seconds: number; each: number }): string {
  if (e.kind === "time") return `${e.default_sets} × ${e.default_seconds} dtk`;
  if (!(e.default_weight > 0)) return `${e.default_sets} set`;
  return `${e.default_sets} set · ${fmtNum(e.default_weight)} kg${e.each ? " each" : ""}`;
}

export const DAY_LONG = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"] as const;
export const dayShort = (dow: number) => DAYS_SHORT[dow];
