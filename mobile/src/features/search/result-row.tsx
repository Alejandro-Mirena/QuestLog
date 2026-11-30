import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { GameCover } from "@/components/game-cover";
import { Colors } from "@/constants/colors";
import type { CatalogGame } from "@/features/library/catalog";

type ResultRowProps = {
  game: CatalogGame;
  inLog: boolean;
};

export function ResultRow({ game, inLog }: ResultRowProps) {
  const router = useRouter();

  return (
    <Pressable
      onPress={() => router.push(`/game/${game.id}`)}
      accessibilityRole="button"
      accessibilityLabel={`Ver detalles de ${game.title}${inLog ? ", en tu log" : ""}`}
      style={styles.row}
    >
      <GameCover
        tone={game.tone}
        iconSize={16}
        iconColor="rgba(232, 242, 245, 0.3)"
        style={styles.cover}
      />

      <View style={styles.info}>
        <View style={styles.titleRow}>
          <Text style={styles.title} numberOfLines={1}>
            {game.title}
          </Text>
          {inLog && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>En tu log</Text>
            </View>
          )}
        </View>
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
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    flexShrink: 1,
    color: Colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  badge: {
    backgroundColor: `${Colors.primary}1F`,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: {
    color: Colors.primary,
    fontSize: 9,
    fontWeight: "700",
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
