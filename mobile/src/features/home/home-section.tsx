import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { Colors } from "@/constants/colors";

type HomeSectionProps = {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
  children: ReactNode;
};

export function HomeSection({
  title,
  subtitle,
  actionLabel,
  onAction,
  children,
}: HomeSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <View style={styles.titleWrap}>
          <Text style={styles.title}>{title}</Text>
          {subtitle !== undefined && (
            <Text style={styles.subtitle}>{subtitle}</Text>
          )}
        </View>

        {actionLabel !== undefined && onAction !== undefined && (
          <Pressable
            onPress={onAction}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={actionLabel}
            style={styles.action}
          >
            <Text style={styles.actionText}>{actionLabel}</Text>
            <Ionicons
              name="chevron-forward"
              size={13}
              color={Colors.primary}
              accessible={false}
            />
          </Pressable>
        )}
      </View>

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
    paddingHorizontal: 24,
  },
  titleWrap: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: "600",
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 17,
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
    paddingBottom: 1,
  },
  actionText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "600",
  },
});
