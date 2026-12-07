import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ConfirmDialog } from "@/components/confirm-dialog";
import { ReviewEditor } from "@/components/review-editor";
import { ReviewGamePicker } from "@/components/review-game-picker";
import { Colors } from "@/constants/colors";
import {
  contentWidth as getContentWidth,
  HORIZONTAL_PADDING,
} from "@/constants/layout";
import { useLibrary } from "@/features/library/library-context";
import type { LogGame, Review } from "@/features/library/library-types";
import {
  canCreateReview,
  countOwnReviews,
  MAX_REVIEWS,
} from "@/features/library/review-rating";
import { ReviewCard } from "@/features/profile/review-card";
import { useViewPreferences } from "@/features/profile/view-preferences";

import { ActivityItem } from "./activity-item";
import { FriendCard } from "./friend-card";
import { RecommendationCard } from "./recommendation-card";
import {
  ALEX,
  buildActivityFeed,
  buildFriendSummaries,
  COMMUNITY_REVIEWS,
  RECOMMENDATIONS,
} from "./social-data";
import { SocialTabs } from "./social-tabs";
import type { SocialTab } from "./social-types";

export function SocialScreen() {
  const { width } = useWindowDimensions();
  const { games, reviews, addGame, saveReview, deleteReview } = useLibrary();
  const { showExampleActivity, showFriends } = useViewPreferences();

  const [tab, setTab] = useState<SocialTab>("activity");
  const [likedReviews, setLikedReviews] = useState<string[]>([]);
  const [following, setFollowing] = useState<string[]>(["ana"]);
  const [editor, setEditor] = useState<{
    review: Review;
    isNew: boolean;
  } | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Review | null>(null);

  const reviewCount = countOwnReviews(reviews);
  const canCreate = canCreateReview(reviews);

  const events = useMemo(
    () => buildActivityFeed(games, reviews),
    [games, reviews]
  );

  const friends = useMemo(() => buildFriendSummaries(games), [games]);

  const libraryIds = useMemo(
    () => new Set(games.map((game) => game.id)),
    [games]
  );

  const availableTabs = useMemo<SocialTab[]>(
    () =>
      (["activity", "reviews", "friends", "recommendations"] as SocialTab[]).filter(
        (item) =>
          (item !== "activity" || showExampleActivity) &&
          (item !== "friends" || showFriends)
      ),
    [showExampleActivity, showFriends]
  );

  useEffect(() => {
    if (!availableTabs.includes(tab)) {
      setTab(availableTabs[0]);
    }
  }, [availableTabs, tab]);

  const contentWidth = getContentWidth(width);

  function handleAdd(game: LogGame) {
    if (!libraryIds.has(game.id)) {
      addGame(game);
    }
  }

  function toggleLike(id: string) {
    setLikedReviews((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleFollow(id: string) {
    setFollowing((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={[styles.content, { width: contentWidth }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Social</Text>
          <Text style={styles.subtitle}>Comunidad de ejemplo</Text>
        </View>

        <SocialTabs value={tab} onChange={setTab} tabs={availableTabs} />

        {tab === "activity" && showExampleActivity && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Actividad reciente</Text>
            <View style={styles.feed}>
              {events.map((event) => {
                const review = event.reviewId
                  ? reviews.find((item) => item.id === event.reviewId)
                  : undefined;

                return (
                  <ActivityItem
                    key={event.id}
                    event={event}
                    onEdit={
                      review
                        ? () => setEditor({ review, isNew: false })
                        : undefined
                    }
                  />
                );
              })}
            </View>
          </View>
        )}

        {tab === "reviews" && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.sectionTitleWrap}>
                <Text style={styles.sectionTitle}>Tus reseñas</Text>
                <Text style={styles.sectionCount}>
                  {`${reviewCount}/${MAX_REVIEWS}`}
                </Text>
              </View>
              {canCreate && (
                <Pressable
                  onPress={() => setPickerVisible(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Crear nueva reseña"
                  style={styles.createButton}
                >
                  <Ionicons
                    name="add"
                    size={14}
                    color={Colors.primary}
                    accessible={false}
                  />
                  <Text style={styles.createButtonText}>Nueva reseña</Text>
                </Pressable>
              )}
            </View>

            {!canCreate && (
              <Text style={styles.limitHint}>
                Límite alcanzado. Borra una reseña para crear otra.
              </Text>
            )}

            {reviews.length === 0 ? (
              <Text style={styles.empty}>
                Todavía no has escrito ninguna reseña.
              </Text>
            ) : (
              <View style={styles.feed}>
                {reviews.map((review) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    author={ALEX}
                    onEdit={() => setEditor({ review, isNew: false })}
                    onDelete={() => setPendingDelete(review)}
                  />
                ))}
              </View>
            )}

            <Text style={styles.sectionTitle}>Reseñas de la comunidad</Text>
            <View style={styles.feed}>
              {COMMUNITY_REVIEWS.map((review) => {
                const liked = likedReviews.includes(review.id);

                return (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    author={review.author}
                    likes={review.likes + (liked ? 1 : 0)}
                    liked={liked}
                    onLike={() => toggleLike(review.id)}
                  />
                );
              })}
            </View>
          </View>
        )}

        {tab === "friends" && showFriends && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Amigos</Text>
            <View style={styles.feed}>
              {friends.map((summary) => (
                <FriendCard
                  key={summary.friend.id}
                  summary={summary}
                  isFollowing={following.includes(summary.friend.id)}
                  onToggleFollow={() => toggleFollow(summary.friend.id)}
                />
              ))}
            </View>
          </View>
        )}

        {tab === "recommendations" && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Recomendaciones</Text>
            <View style={styles.feed}>
              {RECOMMENDATIONS.map((recommendation) => (
                <RecommendationCard
                  key={recommendation.id}
                  recommendation={recommendation}
                  alreadyAdded={libraryIds.has(recommendation.game.id)}
                  onAdd={() => handleAdd(recommendation.game)}
                />
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      <ReviewEditor
        review={editor?.review ?? null}
        isNew={editor?.isNew ?? false}
        onSave={saveReview}
        onClose={() => setEditor(null)}
      />

      <ReviewGamePicker
        visible={pickerVisible}
        reviews={reviews}
        onClose={() => setPickerVisible(false)}
        onSelect={(review) => {
          setPickerVisible(false);
          setEditor({ review, isNew: true });
        }}
      />

      <ConfirmDialog
        visible={pendingDelete !== null}
        title="Borrar reseña"
        message={
          pendingDelete
            ? `¿Seguro que quieres borrar tu reseña de ${pendingDelete.game}? Liberarás un cupo.`
            : ""
        }
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            deleteReview(pendingDelete.id);
          }
          setPendingDelete(null);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    alignSelf: "center",
    paddingTop: 20,
    paddingHorizontal: HORIZONTAL_PADDING,
    paddingBottom: 32,
    gap: 22,
  },
  header: {
    gap: 2,
  },
  title: {
    color: Colors.text,
    fontSize: 30,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: 13,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  sectionTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: "600",
  },
  sectionCount: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}1F`,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  createButtonText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "700",
  },
  limitHint: {
    color: Colors.textMuted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: -4,
  },
  empty: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  feed: {
    gap: 10,
  },
});
