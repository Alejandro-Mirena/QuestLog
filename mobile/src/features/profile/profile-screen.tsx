import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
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
import { CURRENT_USER } from "@/constants/user";
import { useLibrary } from "@/features/library/library-context";
import { computeLibraryStats } from "@/features/library/library-stats";
import type { Review } from "@/features/library/library-types";
import {
  canCreateReview,
  countOwnReviews,
  MAX_REVIEWS,
} from "@/features/library/review-rating";

import { buildProfileStats } from "./profile-data";
import { ProfileHeader } from "./profile-header";
import { ReviewCard } from "./review-card";
import { SettingsSection } from "./settings-section";
import { StatsGrid } from "./stats-grid";

export function ProfileScreen() {
  const { width } = useWindowDimensions();
  const { games, reviews, saveReview, deleteReview } = useLibrary();

  const [editor, setEditor] = useState<{
    review: Review;
    isNew: boolean;
  } | null>(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<Review | null>(null);

  const reviewCount = countOwnReviews(reviews);
  const canCreate = canCreateReview(reviews);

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
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleWrap}>
              <Text style={styles.sectionTitle}>Reseñas recientes</Text>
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
            <View style={styles.reviews}>
              {recentReviews.map((review) => (
                <ReviewCard
                  key={review.id}
                  review={review}
                  onEdit={() => setEditor({ review, isNew: false })}
                  onDelete={() => setPendingDelete(review)}
                />
              ))}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferencias de vista</Text>
          <SettingsSection />
        </View>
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
  reviews: {
    gap: 10,
  },
});
