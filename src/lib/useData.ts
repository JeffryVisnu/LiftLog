import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "expo-router";
import { useDataVersion } from "../store/dataVersion";

/** Muat data async saat layar fokus dan setiap kali data berubah. */
export function useData<T>(load: () => Promise<T>, deps: unknown[] = []): { data: T | null; reload: () => void } {
  const v = useDataVersion((s) => s.v);
  const [data, setData] = useState<T | null>(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(() => {
    let alive = true;
    load().then((d) => alive && setData(d)).catch(() => {});
    return () => {
      alive = false;
    };
  }, [v, ...deps]);
  useFocusEffect(run);
  useEffect(run, [run]);
  return { data, reload: run };
}
