import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';

type GameTileProps = {
  title: string;
  tone: string;
  width: number;
  statusLabel: string;
  onPress: () => void;
};

export function GameTile({
  title,
  tone,
  width,
  statusLabel,
  onPress,
}: GameTileProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Opciones de estado de ${title}. Actualmente ${statusLabel}.`}
      style={[styles.tile, { width }]}
    >
      <View style={[styles.cover, { backgroundColor: tone }]}>
        <Ionicons
          name="game-controller"
          size={30}
          color="rgba(232, 242, 245, 0.28)"
        />
      </View>
      <View style={styles.badge}>
        <Ionicons name="ellipsis-horizontal" size={14} color={Colors.textMuted} />
      </View>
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
    alignItems: 'center',
    justifyContent: 'center',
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
