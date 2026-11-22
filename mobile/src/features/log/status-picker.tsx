import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/colors';
import type { LibraryStatus, LogGame } from '@/features/library/library-types';

type IconName = keyof typeof Ionicons.glyphMap;

export const STATUS_LABEL: Record<LibraryStatus, string> = {
  playing: 'Jugando',
  completed: 'Completado',
  backlog: 'Pendiente',
  dropped: 'Abandonado',
};

const OPTIONS: { status: LibraryStatus; icon: IconName; color: string }[] = [
  { status: 'playing', icon: 'play', color: Colors.primary },
  { status: 'completed', icon: 'checkmark-circle', color: Colors.rating },
  { status: 'backlog', icon: 'bookmark', color: Colors.textMuted },
  { status: 'dropped', icon: 'close-circle', color: Colors.danger },
];

type StatusPickerProps = {
  game: LogGame | null;
  onSelect: (status: LibraryStatus) => void;
  onClose: () => void;
};

export function StatusPicker({ game, onSelect, onClose }: StatusPickerProps) {
  if (!game) {
    return null;
  }

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable
          style={styles.backdrop}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Cerrar opciones de estado"
        />

        <View style={styles.sheetWrap}>
          <View style={styles.sheet}>
            <View style={styles.handle} />

            <View style={styles.header}>
              <View style={[styles.cover, { backgroundColor: game.tone }]}>
                <Ionicons name="game-controller" size={22} color="rgba(232, 242, 245, 0.5)" />
              </View>
              <View style={styles.headerText}>
                <Text style={styles.headerTitle} numberOfLines={2}>
                  {game.title}
                </Text>
                <Text style={styles.headerSubtitle}>Elige el nuevo estado</Text>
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

            <View style={styles.options}>
              {OPTIONS.map((option) => {
                const isCurrent = option.status === game.status;

                return (
                  <Pressable
                    key={option.status}
                    disabled={isCurrent}
                    onPress={() => onSelect(option.status)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isCurrent, disabled: isCurrent }}
                    style={[styles.option, isCurrent && styles.optionCurrent]}
                  >
                    <View style={[styles.optionIcon, { backgroundColor: `${option.color}1F` }]}>
                      <Ionicons name={option.icon} size={16} color={option.color} />
                    </View>
                    <Text style={[styles.optionLabel, isCurrent && styles.optionLabelCurrent]}>
                      {STATUS_LABEL[option.status]}
                    </Text>
                    {isCurrent ? (
                      <View style={styles.currentBadge}>
                        <Text style={styles.currentText}>Actual</Text>
                      </View>
                    ) : (
                      <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
                    )}
                  </Pressable>
                );
              })}
            </View>
          </View>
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
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
  },
  sheetWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
  },
  sheet: {
    width: '100%',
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
    paddingBottom: 28,
    gap: 18,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  cover: {
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
    gap: 3,
  },
  headerTitle: {
    color: Colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  close: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  options: {
    gap: 8,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.background,
  },
  optionCurrent: {
    opacity: 0.65,
  },
  optionIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLabel: {
    flex: 1,
    color: Colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  optionLabelCurrent: {
    color: Colors.textMuted,
  },
  currentBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
    backgroundColor: Colors.card,
  },
  currentText: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: '700',
  },
});
