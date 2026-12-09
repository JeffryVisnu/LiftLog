import { create } from "zustand";

/** Dinaikkan setiap ada penulisan data supaya layar lain memuat ulang. */
export const useDataVersion = create<{ v: number; bump: () => void }>((set) => ({ v: 0, bump: () => set((s) => ({ v: s.v + 1 })) }));
export const bumpData = () => useDataVersion.getState().bump();
