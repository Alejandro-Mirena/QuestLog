import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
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
import { CURRENT_USER } from "@/constants/user";
import { useLibrary } from "@/features/library/library-context";
import { computeLibraryStats } from "@/features/library/library-stats";
import type { LogGame, Review } from "@/features/library/library-types";
import { ReviewCard } from "@/features/profile/review-card";
import {
  canCreateReview,
  countOwnReviews,
  MAX_REVIEWS,
} from "@/features/library/review-rating";

import { ContinuePlaying } from "./continue-playing";
import { HomeSection } from "./home-section";
import { RecommendationsCarousel } from "./recommendations-carousel";
import { buildRecommendations } from "./recommendations";
import { UpcomingCarousel } from "./upcoming-carousel";

export function HomeScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { games, reviews, saveReview } = useLibrary();

  const [editor, setEditor] = useState<{
    review: Review;
    isNew: boolean;
  } | null>(null);

  const contentWidth = getContentWidth(width);
  const stats = useMemo(
    () => computeLibraryStats(games, reviews),
    [games, reviews],
  );
  const recommendations = useMemo(
    () => buildRecommendations(games, reviews),
    [games, reviews],
  );
  const recentReviews = useMemo(() => reviews.slice(0, 2), [reviews]);
  const reviewedIds = useMemo(
    () => new Set(reviews.map((review) => review.id)),
    [reviews],
  );

  const reviewCount = countOwnReviews(reviews);
  const canCreate = canCreateReview(reviews);

  const summaryStats = [
    { id: "games", label: "Juegos", value: stats.totalGames },
    { id: "completed", label: "Completados", value: stats.completed },
    { id: "hours", label: "Horas", value: stats.hours },
  ];

  function handleReview(game: LogGame) {
    const existing = reviews.find((review) => review.id === game.id);

    if (existing) {
      setEditor({ review: existing, isNew: false });
      return;
    }

    if (!canCreate) {
      return;
    }

    setEditor({
      isNew: true,
      review: {
        id: game.id,
        game: game.title,
        rating: 0,
        minutesAgo: 0,
        text: "",
        tone: game.tone,
      },
    });
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={[styles.content, { width: contentWidth }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.hero}>
          <View style={styles.heroTop}>
            <View style={styles.heroText}>
              <Text style={styles.eyebrow}>TU BIBLIOTECA</Text>
              <Text style={styles.title}>{`Hola, ${CURRENT_USER.name}`}</Text>
              <Text style={styles.subtitle}>
                {`${stats.playing} jugando · ${stats.backlog} en backlog`}
              </Text>
            </View>

            <View style={styles.avatar}>
              <Ionicons
                name="game-controller"
                size={26}
                color={Colors.primary}
                accessible={false}
              />
            </View>
          </View>

          <View style={styles.stats}>
            {summaryStats.map((stat) => (
              <View key={stat.id} style={styles.stat}>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <HomeSection
          title="Continúa jugando"
          subtitle="Tus partidas en marcha, ordenadas por horas jugadas."
          actionLabel="Mi Log"
          onAction={() => router.push("/log")}
        >
          <ContinuePlaying
            games={games}
            reviewedIds={reviewedIds}
            canCreateReview={canCreate}
            onReview={handleReview}
          />
        </HomeSection>

        <HomeSection
          title="Tus reseñas recientes"
          subtitle={
            reviews.length === 0
              ? "Sin reseñas todavía"
              : `${reviewCount} de ${MAX_REVIEWS} reseñas usadas`
          }
          actionLabel="Ver perfil"
          onAction={() => router.push("/profile")}
        >
          {recentReviews.length === 0 ? (
            <Text style={styles.empty}>
              Todavía no has escrito ninguna reseña. Puntúa un juego y aparecerá
              aquí.
            </Text>
          ) : (
            <View style={styles.reviews}>
              {recentReviews.map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </View>
          )}
        </HomeSection>

        <HomeSection
          title="Recomendado para ti"
          subtitle="Juegos del catálogo que encajan con los géneros que más juegas."
        >
          <RecommendationsCarousel recommendations={recommendations} />
        </HomeSection>

        <UpcomingCarousel />
      </ScrollView>

      <ReviewEditor
        review={editor?.review ?? null}
        isNew={editor?.isNew ?? false}
        onSave={saveReview}
        onClose={() => setEditor(null)}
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
    paddingBottom: 32,
    gap: 22,
  },
  hero: {
    marginHorizontal: HORIZONTAL_PADDING,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 20,
    padding: 18,
    gap: 18,
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  heroText: {
    flex: 1,
    gap: 3,
  },
  eyebrow: {
    color: Colors.primary,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  title: {
    color: Colors.text,
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  subtitle: {
    color: Colors.textMuted,
    fontSize: 13,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: `${Colors.primary}1A`,
    borderWidth: 1,
    borderColor: `${Colors.primary}40`,
  },
  stats: {
    flexDirection: "row",
    gap: 10,
  },
  stat: {
    flex: 1,
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 8,
    gap: 1,
  },
  statValue: {
    color: Colors.text,
    fontSize: 20,
    fontWeight: "700",
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: 11,
  },
  reviews: {
    gap: 10,
    paddingHorizontal: 24,
  },
  empty: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
    paddingHorizontal: 24,
  },
});
