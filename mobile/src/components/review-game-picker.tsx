import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { GameCover } from "@/components/game-cover";
import { Colors } from "@/constants/colors";
import { CATALOG } from "@/features/library/catalog";
import type { Review } from "@/features/library/library-types";

type ReviewGamePickerProps = {
  visible: boolean;
  reviews: Review[];
  onSelect: (review: Review) => void;
  onClose: () => void;
};

export function ReviewGamePicker({
  visible,
  reviews,
  onSelect,
  onClose,
}: ReviewGamePickerProps) {
  const options = useMemo(() => {
    const reviewed = new Set(reviews.map((review) => review.id));

    return Object.values(CATALOG).filter((game) => !reviewed.has(game.id));
  }, [reviews]);

  function handleSelect(gameId: string) {
    const game = CATALOG[gameId];

    if (!game) {
      return;
    }

    onSelect({
      id: game.id,
      game: game.title,
      rating: 0,
      minutesAgo: 0,
      text: "",
      tone: game.tone,
    });
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar selector de juego"
        />

        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.header}>
            <View style={styles.headerText}>
              <Text style={styles.title}>Nueva reseña</Text>
              <Text style={styles.subtitle}>
                Elige un juego para puntuarlo y escribir tu opinión.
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

          {options.length === 0 ? (
            <Text style={styles.empty}>
              Ya tienes una reseña de todos los juegos del catálogo.
            </Text>
          ) : (
            <ScrollView
              style={styles.list}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            >
              {options.map((game) => (
                <Pressable
                  key={game.id}
                  onPress={() => handleSelect(game.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`Reseñar ${game.title}`}
                  style={styles.option}
                >
                  <GameCover
                    tone={game.tone}
                    iconSize={18}
                    iconColor="rgba(232, 242, 245, 0.4)"
                    style={styles.cover}
                  />
                  <View style={styles.optionText}>
                    <Text style={styles.optionTitle} numberOfLines={1}>
                      {game.title}
                    </Text>
                    <Text style={styles.optionMeta} numberOfLines={1}>
                      {`${game.genres.slice(0, 2).join(" · ")} · ${game.year}`}
                    </Text>
                  </View>
                  <Ionicons
                    name="chevron-forward"
                    size={16}
                    color={Colors.textMuted}
                    accessible={false}
                  />
                </Pressable>
              ))}
            </ScrollView>
          )}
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
  sheet: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignSelf: "center",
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
    paddingBottom: 24,
    gap: 14,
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
  headerText: {
    flex: 1,
    gap: 3,
  },
  title: {
    color: Colors.text,
    fontSize: 16,
    fontWeight: "700",
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  close: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.background,
  },
  list: {
    maxHeight: 420,
  },
  listContent: {
    gap: 8,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    padding: 10,
  },
  cover: {
    width: 38,
    height: 48,
    borderRadius: 8,
  },
  optionText: {
    flex: 1,
    gap: 2,
  },
  optionTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  optionMeta: {
    color: Colors.textMuted,
    fontSize: 11,
  },
  empty: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    paddingBottom: 8,
  },
});
