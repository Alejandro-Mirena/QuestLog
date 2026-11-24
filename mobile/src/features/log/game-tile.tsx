import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';

import { GameCover } from '@/components/game-cover';
import { Colors } from '@/constants/colors';

type GameTileProps = {
  title: string;
  tone: string;
  width: number;
  statusLabel: string;
  onOpen: () => void;
  onStatusPress: () => void;
};

export function GameTile({
  title,
  tone,
  width,
  statusLabel,
  onOpen,
  onStatusPress,
}: GameTileProps) {
  return (
    <Pressable
      onPress={onOpen}
      accessibilityRole="button"
      accessibilityLabel={`Ver detalles de ${title}`}
      style={[styles.tile, { width }]}
    >
      <GameCover tone={tone} iconSize={30} style={styles.cover} />
      <Pressable
        onPress={onStatusPress}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`Cambiar estado de ${title}. Actualmente ${statusLabel}.`}
        style={styles.badge}
      >
        <Ionicons name="ellipsis-horizontal" size={14} color={Colors.textMuted} />
      </Pressable>
      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    position: 'relative',
  },
  cover: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
  },
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  title: {
    color: Colors.text,
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
  },
});
