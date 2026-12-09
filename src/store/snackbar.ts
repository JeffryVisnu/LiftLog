import { create } from "zustand";

type SnackState = {
  id: number;
  message: string | null;
  actionLabel?: string;
  onAction?: () => void;
  /** Jarak dari bawah layar (di atas nav atau dock). */
  bottom: number;
  show: (message: string, opts?: { actionLabel?: string; onAction?: () => void; bottom?: number }) => void;
  hide: () => void;
};

export const useSnackbar = create<SnackState>((set) => ({
  id: 0,
  message: null,
  bottom: 0,
  show: (message, opts) =>
    set((s) => ({ id: s.id + 1, message, actionLabel: opts?.actionLabel, onAction: opts?.onAction, bottom: opts?.bottom ?? 0 })),
  hide: () => set({ message: null, onAction: undefined, actionLabel: undefined }),
}));

/** Pesan + Urungkan (pengganti dialog konfirmasi). */
export const showUndo = (message: string, onUndo: () => void, bottom?: number) =>
  useSnackbar.getState().show(message, { actionLabel: "Urungkan", onAction: onUndo, bottom });
