import { useState, useCallback } from "react";
import type { LayoutChangeEvent } from "react-native";

export function useWidth(initial = 300) {
  const [width, setWidth] = useState(initial);
  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    setWidth((prev) => (prev === w ? prev : w));
  }, []);
  return { width, onLayout };
}
