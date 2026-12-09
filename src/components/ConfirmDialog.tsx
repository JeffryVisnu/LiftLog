import React from "react";
import { Modal, Pressable, View, StyleSheet } from "react-native";
import { theme } from "../theme/theme";
import { Button, type ButtonVariant } from "./Button";
import { Text } from "./Text";

type Props = {
  visible: boolean;
  title: string;
  message?: string;
  confirmLabel: string;
  confirmVariant?: ButtonVariant;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Hanya untuk dua hal yang tidak bisa diurungkan (lihat DESIGN.md > Prinsip). */
export function ConfirmDialog({ visible, title, message, confirmLabel, confirmVariant = "primary", cancelLabel = "Batal", onConfirm, onCancel }: Props) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel} statusBarTranslucent>
      <View style={styles.wrap}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} accessibilityLabel={cancelLabel} />
        <View style={styles.box} accessibilityViewIsModal>
          <Text variant="title-lg" accessibilityRole="header">
            {title}
          </Text>
          {message ? (
            <Text variant="body-lg" color="text-muted">
              {message}
            </Text>
          ) : null}
          <View style={styles.actions}>
            <Button variant="secondary" size="md" onPress={onCancel} style={{ flex: 1, paddingHorizontal: theme.space[2] }}>
              {cancelLabel}
            </Button>
            <Button variant={confirmVariant} size="md" glow={false} onPress={onConfirm} style={{ flex: 1, paddingHorizontal: theme.space[2] }}>
              {confirmLabel}
            </Button>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "flex-end", padding: theme.space[4], paddingBottom: theme.space[10] },
  box: { backgroundColor: theme.colors.card, borderRadius: theme.radius.lg, padding: theme.space[5], gap: theme.space[3] },
  actions: { flexDirection: "row", gap: theme.space[2], marginTop: theme.space[2] },
});
