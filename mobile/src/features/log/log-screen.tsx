import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/colors';
import {
  contentWidth as getContentWidth,
  HORIZONTAL_PADDING,
} from '@/constants/layout';
import { useLibrary } from '@/features/library/library-context';
import type { LibraryStatus, LogGame } from '@/features/library/library-types';

import { GameTile } from './game-tile';
import { StatusPicker, STATUS_LABEL } from './status-picker';
import { StatusTabs } from './status-tabs';

const COLUMNS = 3;
const GAP = 12;

export function LogScreen() {
  const router = useRouter();
  const { games, updateGameStatus } = useLibrary();
  const [status, setStatus] = useState<LibraryStatus>('playing');
  const [pickerGame, setPickerGame] = useState<LogGame | null>(null);
  const { width } = useWindowDimensions();

  const contentWidth = getContentWidth(width);
  const tileWidth = (contentWidth - HORIZONTAL_PADDING * 2 - GAP * (COLUMNS - 1)) / COLUMNS;

  const visibleGames = useMemo(
    () => games.filter((game) => game.status === status),
    [games, status]
  );

  function handleSelect(newStatus: LibraryStatus) {
    if (!pickerGame) {
      return;
    }

    updateGameStatus(pickerGame.id, newStatus);
    setPickerGame(null);
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <View style={[styles.header, { width: contentWidth }]}>
        <Text style={styles.title}>Mi Log</Text>
        <Text style={styles.subtitle}>
          Toca un juego para ver sus detalles · el ícono cambia su estado
        </Text>
        <StatusTabs value={status} onChange={setStatus} />
      </View>

      <FlatList
        key={status}
        data={visibleGames}
        keyExtractor={(game) => game.id}
        numColumns={COLUMNS}
        renderItem={({ item }) => (
          <GameTile
            title={item.title}
            tone={item.tone}
            width={tileWidth}
            statusLabel={STATUS_LABEL[item.status]}
            onOpen={() => router.push(`/game/${item.id}`)}
            onStatusPress={() => setPickerGame(item)}
          />
        )}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[styles.grid, { width: contentWidth }]}
        ListEmptyComponent={
          <Text style={styles.empty}>Aún no tienes juegos en este estado.</Text>
        }
        showsVerticalScrollIndicator={false}
      />

      <StatusPicker
        game={pickerGame}
        onSelect={handleSelect}
        onClose={() => setPickerGame(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    alignSelf: 'center',
    paddingTop: 20,
    paddingBottom: 16,
    gap: 4,
  },
  title: {
    color: Colors.text,
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.5,
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: 13,
    paddingHorizontal: HORIZONTAL_PADDING,
    marginBottom: 12,
  },
  grid: {
    alignSelf: 'center',
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingBottom: 32,
    gap: 16,
  },
  row: {
    gap: GAP,
  },
  empty: {
    color: Colors.textMuted,
    fontSize: 13,
    textAlign: 'center',
    paddingTop: 40,
  },
});
