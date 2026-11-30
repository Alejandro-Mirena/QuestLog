import { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';
import { useLibrary } from '@/features/library/library-context';

import { GameCard } from './game-card';
import { buildPopularGames } from './popular-games';

export function PopularCarousel() {
  const { reviews } = useLibrary();
  const popularGames = useMemo(() => buildPopularGames(reviews), [reviews]);

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Populares</Text>
      <FlatList
        data={popularGames}
        keyExtractor={(game) => game.id}
        renderItem={({ item }) => (
          <GameCard
            id={item.id}
            title={item.title}
            genre={item.genre}
            rating={item.rating}
            tone={item.tone}
          />
        )}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.list}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 12,
  },
  title: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: '600',
    paddingHorizontal: 24,
  },
  list: {
    paddingHorizontal: 24,
    gap: 14,
  },
});
