import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { GameCover } from "@/components/game-cover";
import { Colors } from "@/constants/colors";
import type { LogGame } from "@/features/library/library-types";

type ResultRowProps = {
  game: LogGame;
};

export function ResultRow({ game }: ResultRowProps) {
  const router = useRouter();

  return (
    <Pressable
      onPress={() => router.push(`/game/${game.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`Ver detalles de ${game.title}`}
      style={styles.row}
    >
      <GameCover
        tone={game.tone}
        iconSize={16}
        iconColor="rgba(232, 242, 245, 0.3)"
        style={styles.cover}
      />

      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {game.title}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {game.studio} · {game.year}
        </Text>
        <Text style={styles.genres} numberOfLines={1}>
          {game.genres.join(" · ")}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: Colors.card,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 10,
  },
  cover: {
    width: 44,
    height: 56,
    borderRadius: 8,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  meta: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  genres: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "600",
  },
});
