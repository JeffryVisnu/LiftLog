import React from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { theme, shadow } from "../theme/theme";
import { Icon } from "./Icon";
import { Text } from "./Text";

type Props = { visible: boolean; title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode };

/** Lembar bawah untuk edit dan pencarian. */
export function Sheet({ visible, title, onClose, children, footer }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Tutup" />
        <View style={[styles.sheet, { paddingBottom: insets.bottom + theme.space[4] }]}>
          <View style={styles.head}>
            <Text variant="title-lg" style={{ flex: 1 }} accessibilityRole="header">
              {title}
            </Text>
            <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Tutup" style={styles.close}>
              <Icon name="close" color={theme.colors["text-muted"]} />
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: theme.space[4], paddingBottom: theme.space[2] }}>
            {children}
          </ScrollView>
          {footer}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)" },
  sheet: {
    maxHeight: "88%",
    backgroundColor: theme.colors.card,
    borderTopLeftRadius: theme.radius.xl,
    borderTopRightRadius: theme.radius.xl,
    paddingHorizontal: theme.space[4],
    paddingTop: theme.space[2],
    gap: theme.space[3],
    ...shadow.sheet,
  },
  head: { flexDirection: "row", alignItems: "center", minHeight: theme.size["tap-min"] + 8 },
  close: { width: theme.size["tap-min"], height: theme.size["tap-min"], alignItems: "center", justifyContent: "center", marginRight: -theme.space[2] },
});
