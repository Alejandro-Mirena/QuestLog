import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GameCover } from '@/components/game-cover';
import { Colors } from '@/constants/colors';

type GameCardProps = {
  id: string;
  title: string;
  genre: string;
  rating: number | null;
  tone: string;
};

export function GameCard({ id, title, genre, rating, tone }: GameCardProps) {
  const router = useRouter();

  return (
    <Pressable
      onPress={() => router.push(`/game/${id}`)}
      accessibilityRole="button"
      accessibilityLabel={`Ver detalles de ${title}`}
      style={styles.card}
    >
      <GameCover tone={tone} iconSize={36} style={styles.cover}>
        {rating !== null ? (
          <View style={styles.rating}>
            <Ionicons
              name="star"
              size={11}
              color={Colors.rating}
              accessible={false}
            />
            <Text style={styles.ratingText}>{rating.toFixed(1)}</Text>
          </View>
        ) : (
          <View style={styles.rating}>
            <Text style={styles.noRatingText}>Sin reseñas</Text>
          </View>
        )}
      </GameCover>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <Text style={styles.genre} numberOfLines={1}>
        {genre}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 148,
  },
  cover: {
    height: 190,
    borderRadius: 14,
    marginBottom: 10,
  },
  rating: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(10, 15, 18, 0.78)',
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  ratingText: {
    color: Colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  noRatingText: {
    color: Colors.textMuted,
    fontSize: 10,
    fontWeight: '600',
  },
  title: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  genre: {
    color: Colors.textMuted,
    fontSize: 12,
    marginTop: 2,
  },
});
