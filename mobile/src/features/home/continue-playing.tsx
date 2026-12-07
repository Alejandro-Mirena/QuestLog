import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { GameCover } from "@/components/game-cover";
import { Colors } from "@/constants/colors";
import type { LogGame } from "@/features/library/library-types";

const CARD_WIDTH = 204;

type ContinuePlayingProps = {
  games: LogGame[];
  reviewedIds: ReadonlySet<string>;
  canCreateReview: boolean;
  onReview: (game: LogGame) => void;
};

export function ContinuePlaying({
  games,
  reviewedIds,
  canCreateReview,
  onReview,
}: ContinuePlayingProps) {
  const router = useRouter();

  const playing = useMemo(
    () =>
      games
        .filter((game) => game.status === "playing")
        .sort((a, b) => b.hoursPlayed - a.hoursPlayed),
    [games],
  );

  if (playing.length === 0) {
    return (
      <Text style={styles.empty}>
        No tienes juegos en marcha. Cambia uno a «Jugando» desde Mi Log.
      </Text>
    );
  }

  return (
    <FlatList
      data={playing}
      keyExtractor={(game) => game.id}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => {
        const hasReview = reviewedIds.has(item.id);
        const showReviewAction = hasReview || canCreateReview;

        return (
          <View style={styles.card}>
            <Pressable
              onPress={() => router.push(`/game/${item.id}`)}
              accessibilityRole="button"
              accessibilityLabel={`Abrir ${item.title}`}
              style={styles.open}
            >
              <GameCover tone={item.tone} iconSize={30} style={styles.cover}>
                <View style={styles.hours}>
                  <Ionicons
                    name="time-outline"
                    size={12}
                    color={Colors.text}
                    accessible={false}
                  />
                  <Text style={styles.hoursText}>{`${item.hoursPlayed} h`}</Text>
                </View>
              </GameCover>

              <Text style={styles.title} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {`${item.genres[0]} · ${item.studio}`}
              </Text>
            </Pressable>

            {showReviewAction && (
              <Pressable
                onPress={() => onReview(item)}
                accessibilityRole="button"
                accessibilityLabel={
                  hasReview
                    ? `Editar tu reseña de ${item.title}`
                    : `Escribir una reseña de ${item.title}`
                }
                style={styles.reviewButton}
              >
                <Ionicons
                  name={hasReview ? "pencil" : "create-outline"}
                  size={13}
                  color={Colors.primary}
                  accessible={false}
                />
                <Text style={styles.reviewText}>
                  {hasReview ? "Editar reseña" : "Escribir reseña"}
                </Text>
              </Pressable>
            )}
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 24,
    gap: 12,
  },
  card: {
    width: CARD_WIDTH,
    gap: 8,
  },
  open: {
    gap: 6,
  },
  cover: {
    height: 112,
    borderRadius: 14,
  },
  hours: {
    position: "absolute",
    right: 8,
    bottom: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "rgba(10, 15, 18, 0.78)",
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  hoursText: {
    color: Colors.text,
    fontSize: 10,
    fontWeight: "700",
  },
  title: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  meta: {
    color: Colors.textMuted,
    fontSize: 11,
  },
  reviewButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  reviewText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "700",
  },
  empty: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    paddingHorizontal: 24,
  },
});
