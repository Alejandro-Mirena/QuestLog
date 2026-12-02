import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { GameCover } from "@/components/game-cover";
import { StarRating } from "@/components/star-rating";
import { Colors } from "@/constants/colors";
import { CURRENT_USER } from "@/constants/user";
import type { IconName } from "@/constants/user";
import { formatRelativeTime } from "@/lib/relative-time";

import type { ActivityEvent, ActivityType } from "./social-types";

type ActionStyle = {
  own: string;
  other: string;
  icon: IconName;
  color: string;
};

const ACTIONS: Record<ActivityType, ActionStyle> = {
  completed: {
    own: "Completaste",
    other: "Completó",
    icon: "checkmark-circle",
    color: Colors.primary,
  },
  started: {
    own: "Empezaste a jugar",
    other: "Empezó a jugar",
    icon: "play-circle",
    color: Colors.secondary,
  },
  review: {
    own: "Reseñaste",
    other: "Reseñó",
    icon: "chatbubble-ellipses",
    color: Colors.rating,
  },
  hours: {
    own: "Llevas",
    other: "Lleva",
    icon: "time",
    color: Colors.textMuted,
  },
};

type ActivityItemProps = {
  event: ActivityEvent;
  onEdit?: () => void;
};

export function ActivityItem({ event, onEdit }: ActivityItemProps) {
  const action = ACTIONS[event.type];
  const isOwn = event.author.handle === CURRENT_USER.handle;
  const rating = event.rating;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: event.author.tone }]}>
          <Text style={styles.initial} accessible={false}>
            {event.author.name.charAt(0)}
          </Text>
        </View>

        <View style={styles.author}>
          <Text style={styles.name}>{event.author.name}</Text>
          <Text style={styles.handle}>{event.author.handle}</Text>
        </View>

        <Text style={styles.time}>{formatRelativeTime(event.minutesAgo)}</Text>
      </View>

      <View style={styles.body}>
        <GameCover
          tone={event.tone}
          iconSize={18}
          iconColor="rgba(232, 242, 245, 0.3)"
          style={styles.cover}
        />

        <View style={styles.detail}>
          <Text style={styles.action}>
            {isOwn ? action.own : action.other}
          </Text>
          <Text style={styles.game} numberOfLines={2}>
            {event.game}
          </Text>

          <View style={styles.meta}>
            <Ionicons
              name={action.icon}
              size={13}
              color={action.color}
              accessible={false}
            />

            {rating !== undefined ? (
              <StarRating rating={rating} size={12} />
            ) : (
              <Text style={styles.metaText}>
                {event.hours !== undefined
                  ? `${event.hours} h jugadas`
                  : isOwn
                    ? "En tu log"
                    : "En su log"}
              </Text>
            )}
          </View>
        </View>
      </View>

      {event.quote !== undefined && event.quote !== "" && (
        <Text style={styles.quote}>{`"${event.quote}"`}</Text>
      )}

      {onEdit && (
        <Pressable
          onPress={onEdit}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Editar tu reseña de ${event.game}`}
          style={styles.edit}
        >
          <Ionicons
            name="pencil"
            size={12}
            color={Colors.primary}
            accessible={false}
          />
          <Text style={styles.editText}>Editar</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    gap: 12,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  initial: {
    color: Colors.background,
    fontSize: 14,
    fontWeight: "700",
  },
  author: {
    flex: 1,
    gap: 1,
  },
  name: {
    color: Colors.text,
    fontSize: 13,
    fontWeight: "700",
  },
  handle: {
    color: Colors.textMuted,
    fontSize: 11,
  },
  time: {
    color: Colors.textMuted,
    fontSize: 11,
  },
  body: {
    flexDirection: "row",
    gap: 12,
  },
  cover: {
    width: 44,
    height: 56,
    borderRadius: 8,
  },
  detail: {
    flex: 1,
    gap: 3,
  },
  action: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  game: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "600",
    lineHeight: 19,
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 2,
  },
  metaText: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  quote: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    borderLeftWidth: 2,
    borderLeftColor: Colors.border,
    paddingLeft: 10,
  },
  edit: {
    alignSelf: "flex-end",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 2,
  },
  editText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "700",
  },
});
