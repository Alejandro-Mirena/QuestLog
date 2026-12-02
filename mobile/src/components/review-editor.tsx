import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { GameCover } from "@/components/game-cover";
import { RatingInput } from "@/components/rating-input";
import { Colors } from "@/constants/colors";
import type { Review } from "@/features/library/library-types";

type ReviewEditorProps = {
  review: Review | null;
  isNew?: boolean;
  onSave: (id: string, rating: number, text: string) => void;
  onClose: () => void;
};

export function ReviewEditor({
  review,
  isNew = false,
  onSave,
  onClose,
}: ReviewEditorProps) {
  const [draftRating, setDraftRating] = useState(review?.rating ?? 0);
  const [draftText, setDraftText] = useState(review?.text ?? "");

  useEffect(() => {
    if (review) {
      setDraftRating(review.rating);
      setDraftText(review.text);
    }
  }, [review]);

  if (!review) {
    return null;
  }

  const canSave = draftRating >= 1;

  function handleSave() {
    if (!review || !canSave) {
      return;
    }

    onSave(review.id, draftRating, draftText);
    onClose();
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel={
            isNew ? "Cerrar creación de reseña" : "Cerrar edición de reseña"
          }
        />

        <View style={styles.sheetWrap}>
          <View style={styles.sheet}>
            <View style={styles.handle} />

            <View style={styles.header}>
              <GameCover
                tone={review.tone}
                iconSize={22}
                iconColor="rgba(232, 242, 245, 0.5)"
                style={styles.cover}
              />
              <View style={styles.headerText}>
                <Text style={styles.headerTitle} numberOfLines={2}>
                  {review.game}
                </Text>
                <Text style={styles.headerSubtitle}>
                  {isNew ? "Escribe tu reseña" : "Edita tu reseña"}
                </Text>
              </View>
              <Pressable
                onPress={onClose}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel="Cerrar"
                style={styles.close}
              >
                <Ionicons name="close" size={18} color={Colors.textMuted} />
              </Pressable>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Tu nota</Text>
              <RatingInput value={draftRating} onChange={setDraftRating} />
              <Text style={styles.hint}>
                {draftRating === 0 ? "Sin puntuar" : `${draftRating} de 5`}
              </Text>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Tu comentario</Text>
              <TextInput
                value={draftText}
                onChangeText={setDraftText}
                placeholder="Escribe tu opinión..."
                placeholderTextColor={Colors.textMuted}
                multiline
                maxLength={500}
                accessibilityLabel="Tu comentario"
                style={styles.input}
              />
            </View>

            <View style={styles.actions}>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Cancelar"
                style={[styles.action, styles.actionCancel]}
              >
                <Text style={styles.actionCancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                disabled={!canSave}
                accessibilityRole="button"
                accessibilityLabel={isNew ? "Publicar reseña" : "Guardar reseña"}
                accessibilityState={{ disabled: !canSave }}
                style={[
                  styles.action,
                  styles.actionSave,
                  !canSave && styles.actionDisabled,
                ]}
              >
                <Text style={styles.actionSaveText}>
                  {isNew ? "Publicar" : "Guardar"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.65)",
  },
  sheetWrap: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
  },
  sheet: {
    width: "100%",
    maxWidth: 480,
    backgroundColor: Colors.card,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
    gap: 16,
  },
  handle: {
    alignSelf: "center",
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  cover: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  headerText: {
    flex: 1,
    gap: 3,
  },
  headerTitle: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: "700",
  },
  headerSubtitle: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  close: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.background,
  },
  field: {
    alignItems: "flex-start",
    gap: 8,
  },
  label: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "600",
  },
  hint: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  input: {
    width: "100%",
    minHeight: 88,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: Colors.text,
    fontSize: 13,
    lineHeight: 19,
    textAlignVertical: "top",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  action: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    paddingVertical: 12,
  },
  actionCancel: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionCancelText: {
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: "700",
  },
  actionSave: {
    backgroundColor: Colors.primary,
  },
  actionDisabled: {
    opacity: 0.5,
  },
  actionSaveText: {
    color: Colors.background,
    fontSize: 13,
    fontWeight: "700",
  },
});
