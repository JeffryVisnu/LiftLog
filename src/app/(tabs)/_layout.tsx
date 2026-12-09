import React from "react";
import { Tabs } from "expo-router/js-tabs";
import { BottomNav } from "../../components/BottomNav";
import { theme } from "../../theme/theme";

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <BottomNav {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: theme.colors.bg } }}
    >
      <Tabs.Screen name="index" options={{ title: "Beranda" }} />
      <Tabs.Screen name="riwayat" options={{ title: "Riwayat" }} />
      <Tabs.Screen name="analisis" options={{ title: "Analisis" }} />
      <Tabs.Screen name="template" options={{ title: "Template" }} />
    </Tabs>
  );
}
