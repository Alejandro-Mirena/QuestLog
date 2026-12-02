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
import type { Review } from "@/features/library/library-types";

import { buildProfileStats } from "./profile-data";
import { ProfileHeader } from "./profile-header";
import { ReviewCard } from "./review-card";
import { SettingsSection } from "./settings-section";
import { StatsGrid } from "./stats-grid";

export function ProfileScreen() {
  const { width } = useWindowDimensions();
  const { games, reviews, saveReview } = useLibrary();

  const [editingReview, setEditingReview] = useState<Review | null>(null);

  const stats = useMemo(
    () => buildProfileStats(computeLibraryStats(games, reviews)),
    [games, reviews]
  );

  const recentReviews = useMemo(() => reviews.slice(0, 3), [reviews]);

  const contentWidth = getContentWidth(width);

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={[styles.content, { width: contentWidth }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Perfil</Text>
          <Text style={styles.subtitle}>
            Tus estadísticas, tus reseñas y preferencias
          </Text>
        </View>

        <ProfileHeader
          name={CURRENT_USER.name}
          handle={CURRENT_USER.handle}
          bio={CURRENT_USER.bio}
          memberSince={CURRENT_USER.memberSince}
        />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Estadísticas</Text>
          <StatsGrid stats={stats} />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reseñas recientes</Text>
          <View style={styles.reviews}>
            {recentReviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                onEdit={() => setEditingReview(review)}
              />
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferencias de vista</Text>
          <SettingsSection />
        </View>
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
  reviews: {
    gap: 10,
  },
});
