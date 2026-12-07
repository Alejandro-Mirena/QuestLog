import { FlatList, StyleSheet, Text } from "react-native";

import { Colors } from "@/constants/colors";

import { GameCard } from "./game-card";
import type { Recommendation } from "./recommendations";

type RecommendationsCarouselProps = {
  recommendations: Recommendation[];
};

export function RecommendationsCarousel({
  recommendations,
}: RecommendationsCarouselProps) {
  if (recommendations.length === 0) {
    return (
      <Text style={styles.empty}>
        No encontramos juegos nuevos que encajen con tus gustos. Explora el
        catálogo para ampliar tu biblioteca.
      </Text>
    );
  }

  return (
    <FlatList
      data={recommendations}
      keyExtractor={(game) => game.id}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <GameCard
          id={item.id}
          title={item.title}
          genre={`Te gusta ${item.match}`}
          rating={item.rating}
          tone={item.tone}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    paddingHorizontal: 24,
    gap: 12,
  },
  empty: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    paddingHorizontal: 24,
  },
});
