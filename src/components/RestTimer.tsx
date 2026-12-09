import React, { useEffect, useRef, useState } from "react";
import { Pressable, View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { fmtMS } from "../lib/format";
import { Button } from "./Button";
import { Icon } from "./Icon";
import { Text } from "./Text";

type Props = {
  defaultSeconds?: number;
  /** Ubah nilai ini untuk memulai ulang timer (timer otomatis saat set dicentang). */
  startSignal?: number;
  onClose: () => void;
};

/** Panel timer istirahat. Tanpa suara/getar kecuali diatur di Pengaturan. */
export function RestTimer({ defaultSeconds = 90, startSignal, onClose }: Props) {
  const [total, setTotal] = useState(defaultSeconds);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [left, setLeft] = useState(defaultSeconds);
  const pausedLeft = useRef(defaultSeconds);

  useEffect(() => {
    if (startSignal === undefined || startSignal === 0) return;
    pausedLeft.current = total;
    setLeft(total);
    setEndAt(Date.now() + total * 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startSignal]);

  useEffect(() => {
    if (endAt === null) return;
    const tick = () => {
      const l = Math.max(0, Math.round((endAt - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) {
        setEndAt(null);
        pausedLeft.current = total;
      }
    };
    tick();
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, [endAt, total]);

  const running = endAt !== null;
  const adjust = (d: number) => {
    if (running) {
      setEndAt((e) => (e === null ? e : Math.max(Date.now(), e + d * 1000)));
    } else {
      const n = Math.max(15, left + d);
      setLeft(n);
      setTotal(n);
      pausedLeft.current = n;
    }
  };
  const toggle = () => {
    if (running) {
      pausedLeft.current = left;
      setEndAt(null);
    } else {
      const from = left > 0 ? left : total;
      setLeft(from);
      setEndAt(Date.now() + from * 1000);
    }
  };

  return (
    <View style={styles.panel} accessibilityLabel="Timer istirahat">
      <View style={styles.top}>
        <Text variant="label" color="text-muted">
          Istirahat
        </Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Tutup timer" onPress={onClose} style={styles.close} hitSlop={4}>
          <Icon name="close" size={24} color={theme.colors["text-muted"]} />
        </Pressable>
      </View>
      <Text variant="num-hero" style={{ textAlign: "center" }} accessibilityLiveRegion="polite">
        {fmtMS(left)}
      </Text>
      <View style={styles.controls}>
        <Button variant="secondary" size="md" onPress={() => adjust(-15)} style={{ flex: 1, paddingHorizontal: 0 }} accessibilityLabel="Kurangi 15 detik">
          −15
        </Button>
        <Button variant="primary" size="md" onPress={toggle} glow={false} style={{ flex: 1.4, paddingHorizontal: 0 }}>
          {running ? "Jeda" : "Mulai"}
        </Button>
        <Button variant="secondary" size="md" onPress={() => adjust(15)} style={{ flex: 1, paddingHorizontal: 0 }} accessibilityLabel="Tambah 15 detik">
          +15
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, padding: theme.space[4], gap: theme.space[2] },
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  close: { width: theme.size["tap-min"], height: theme.size["tap-min"], alignItems: "center", justifyContent: "center", marginRight: -theme.space[3] },
  controls: { flexDirection: "row", gap: theme.space[2] },
});
