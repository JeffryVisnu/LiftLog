import React from "react";
import { View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { Icon } from "./Icon";
import { Text } from "./Text";

export type DayState = "done" | "today" | "scheduled" | "rest";
export type WeekDay = { dow: string; date: number; state: DayState; todayDone?: boolean };

const STATE_LABEL: Record<DayState, string> = { done: "selesai", today: "hari ini", scheduled: "terjadwal", rest: "istirahat" };

/** Bentuk membedakan status: centang, cincin tebal, cincin tipis, tanpa cincin. */
export function WeekStrip({ days }: { days: WeekDay[] }) {
  return (
    <View style={styles.row}>
      {days.map((d, i) => (
        <View key={i} style={styles.day} accessible accessibilityLabel={`${d.dow} ${d.date}, ${STATE_LABEL[d.state]}`}>
          <Text variant="caption" color={d.state === "today" ? "text" : "text-muted"}>
            {d.dow}
          </Text>
          <View
            style={[
              styles.circle,
              d.state === "done" && styles.done,
              d.state === "today" && styles.today,
              d.state === "scheduled" && styles.scheduled,
            ]}
          >
            {d.state === "done" ? (
              <Icon name="check" size={20} strokeWidth={3} color={theme.colors["on-primary"]} />
            ) : (
              <Text variant="num-md" color={d.state === "rest" ? "text-subtle" : "text"} style={{ fontSize: 16 }}>
                {d.date}
              </Text>
            )}
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", justifyContent: "space-between" },
  day: { alignItems: "center", gap: theme.space[1], flex: 1 },
  circle: { width: 40, height: 40, borderRadius: theme.radius.pill, alignItems: "center", justifyContent: "center" },
  done: { backgroundColor: theme.colors.primary },
  today: { borderWidth: 3, borderColor: theme.colors.primary, backgroundColor: theme.colors["primary-muted"] },
  scheduled: { borderWidth: 1.5, borderColor: theme.colors["line-strong"] },
});
