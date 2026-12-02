import { useEffect, useMemo, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ReviewEditor } from "@/components/review-editor";
import { Colors } from "@/constants/colors";
import {
  contentWidth as getContentWidth,
  HORIZONTAL_PADDING,
} from "@/constants/layout";
import { useLibrary } from "@/features/library/library-context";
import type { LogGame, Review } from "@/features/library/library-types";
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
  const { games, reviews, addGame, saveReview } = useLibrary();
  const { showExampleActivity, showFriends } = useViewPreferences();

  const [tab, setTab] = useState<SocialTab>("activity");
  const [likedReviews, setLikedReviews] = useState<string[]>([]);
  const [following, setFollowing] = useState<string[]>(["ana"]);
  const [editingReview, setEditingReview] = useState<Review | null>(null);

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
                      review ? () => setEditingReview(review) : undefined
                    }
                  />
                );
              })}
            </View>
          </View>
        )}

        {tab === "reviews" && (
          <View style={styles.section}>
            {reviews.length > 0 && (
              <>
                <Text style={styles.sectionTitle}>Tus reseñas</Text>
                <View style={styles.feed}>
                  {reviews.map((review) => (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      author={ALEX}
                      onEdit={() => setEditingReview(review)}
                    />
                  ))}
                </View>
              </>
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
        review={editingReview}
        onSave={saveReview}
        onClose={() => setEditingReview(null)}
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
  sectionTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: "600",
  },
  feed: {
    gap: 10,
  },
});
