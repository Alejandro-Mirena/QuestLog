import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { GameCover } from "@/components/game-cover";
import { RatingInput } from "@/components/rating-input";
import { Colors } from "@/constants/colors";
import type { Review } from "@/features/library/library-types";

type RatingEditorProps = {
  review: Review | null;
  onSave: (id: string, rating: number) => void;
  onClose: () => void;
};

export function RatingEditor({ review, onSave, onClose }: RatingEditorProps) {
  const [draft, setDraft] = useState(review?.rating ?? 0);

  useEffect(() => {
    if (review) {
      setDraft(review.rating);
    }
  }, [review]);

  if (!review) {
    return null;
  }

  function handleSave() {
    if (!review) {
      return;
    }

    onSave(review.id, draft);
    onClose();
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar edición de nota"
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
                <Text style={styles.headerSubtitle}>Edita tu nota</Text>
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

            <View style={styles.rating}>
              <RatingInput value={draft} onChange={setDraft} />
              <Text style={styles.ratingValue}>{`${draft} de 5`}</Text>
            </View>

            <View style={styles.actions}>
              <Pressable
                onPress={onClose}
                accessibilityRole="button"
                accessibilityLabel="Cancelar edición"
                style={[styles.action, styles.actionCancel]}
              >
                <Text style={styles.actionCancelText}>Cancelar</Text>
              </Pressable>
              <Pressable
                onPress={handleSave}
                accessibilityRole="button"
                accessibilityLabel="Guardar nota"
                style={[styles.action, styles.actionSave]}
              >
                <Text style={styles.actionSaveText}>Guardar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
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
    gap: 18,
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
  rating: {
    alignItems: "flex-start",
    gap: 8,
  },
  ratingValue: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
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
  actionSaveText: {
    color: Colors.background,
    fontSize: 13,
    fontWeight: "700",
  },
});
