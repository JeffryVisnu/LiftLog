import React, { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
  Montserrat_800ExtraBold,
} from "@expo-google-fonts/montserrat";
import { theme } from "../theme/theme";
import { getDb } from "../db";
import { SnackbarHost } from "../components/Snackbar";
import { syncReminders } from "../lib/reminders";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
    Montserrat_800ExtraBold,
  });
  const [dbReady, setDbReady] = useState(false);
  const [dbError, setDbError] = useState<string | null>(null);

  useEffect(() => {
    getDb()
      .then(() => {
        setDbReady(true);
        syncReminders().catch(() => {});
      })
      .catch((e) => setDbError(String(e?.message ?? e)));
  }, []);

  const ready = fontsLoaded && dbReady;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.colors.bg, alignItems: "center", justifyContent: "center" }}>
        {dbError ? null : <ActivityIndicator color={theme.colors.primary} />}
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: theme.colors.bg }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.colors.bg }, animation: "fade" }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="sesi" options={{ gestureEnabled: false }} />
          <Stack.Screen name="recap/[id]" />
          <Stack.Screen name="pengaturan" />
        </Stack>
        <SnackbarHost />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
