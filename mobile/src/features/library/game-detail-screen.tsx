import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { GameCover } from "@/components/game-cover";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { RatingInput } from "@/components/rating-input";
import { ReviewEditor } from "@/components/review-editor";
import { StarRating } from "@/components/star-rating";
import { Colors } from "@/constants/colors";
import {
  contentWidth as getContentWidth,
  HORIZONTAL_PADDING,
} from "@/constants/layout";
import { CATALOG } from "@/features/library/catalog";
import { useLibrary } from "@/features/library/library-context";
import type { Review } from "@/features/library/library-types";
import { STATUS_LABEL } from "@/features/log/status-picker";
import { ReviewCard } from "@/features/profile/review-card";

import { averageRating, buildGameReviews } from "./game-reviews";
import { canCreateReview, MAX_REVIEWS } from "./review-rating";

type GameDetailScreenProps = {
  id: string;
};

type ReviewEditorState = {
  review: Review;
  isNew: boolean;
};

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Chip({ label, highlight = false }: { label: string; highlight?: boolean }) {
  return (
    <View style={[styles.chip, highlight && styles.chipHighlight]}>
      <Text style={[styles.chipText, highlight && styles.chipTextHighlight]}>
        {label}
      </Text>
    </View>
  );
}

export function GameDetailScreen({ id }: GameDetailScreenProps) {
  const router = useRouter();
  const { games, reviews, addGame, rateGame, saveReview, deleteReview } =
    useLibrary();
  const { width } = useWindowDimensions();
  const contentWidth = getContentWidth(width);

  const game = CATALOG[id];
  const gameReviews = useMemo(() => buildGameReviews(id, reviews), [id, reviews]);
  const rating = useMemo(() => averageRating(gameReviews), [gameReviews]);
  const ownReview = useMemo(
    () => reviews.find((review) => review.id === id) ?? null,
    [id, reviews]
  );
  const libraryGame = games.find((item) => item.id === id);
  const canCreate = canCreateReview(reviews);

  const newReview = useMemo<Review | null>(
    () =>
      game
        ? {
            id: game.id,
            game: game.title,
            rating: 0,
            minutesAgo: 0,
            text: "",
            tone: game.tone,
          }
        : null,
    [game]
  );

  const [editor, setEditor] = useState<ReviewEditorState | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Review | null>(null);

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
      return;
    }

    router.replace("/");
  }

  if (!game) {
    return (
      <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
        <View style={[styles.content, styles.centered, { width: contentWidth }]}>
          <Ionicons
            name="game-controller-outline"
            size={42}
            color={Colors.textMuted}
            accessible={false}
          />
          <Text style={styles.notFoundTitle}>Juego no encontrado</Text>
          <Text style={styles.notFoundText}>
            No hay detalles guardados para este identificador.
          </Text>
          <Pressable
            onPress={handleBack}
            hitSlop={10}
            accessibilityRole="button"
            style={styles.notFoundAction}
          >
            <Text style={styles.notFoundActionText}>Volver</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  function handleAdd() {
    addGame({
      id: game.id,
      title: game.title,
      status: "backlog",
      tone: game.tone,
      hoursPlayed: 0,
      studio: game.studio,
      genres: game.genres,
      platforms: game.platforms,
      year: game.year,
    });
  }

  return (
    <SafeAreaView style={styles.screen} edges={["top", "left", "right"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.content, { width: contentWidth }]}>
          <View style={styles.topBar}>
            <Pressable
              onPress={handleBack}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Volver"
              style={styles.backButton}
            >
              <Ionicons
                name="arrow-back"
                size={19}
                color={Colors.text}
                accessible={false}
              />
            </Pressable>
            <Text style={styles.topTitle} numberOfLines={1}>
              Detalle del juego
            </Text>
            <View style={styles.backSpacer} />
          </View>

          <View style={styles.hero}>
            <GameCover tone={game.tone} iconSize={46} style={styles.cover} />

            <View style={styles.heroInfo}>
              <Text style={styles.gameTitle}>{game.title}</Text>
              <Text style={styles.gameMeta}>{`${game.year} · ${game.studio}`}</Text>

              <View style={styles.ratingRow}>
                {rating === null ? (
                  <Text style={styles.noRating}>Sin reseñas todavía</Text>
                ) : (
                  <>
                    <StarRating rating={Math.round(rating)} size={15} />
                    <Text style={styles.ratingNumber}>{rating.toFixed(1)}</Text>
                    <Text style={styles.ratingCount}>{`(${gameReviews.length})`}</Text>
                  </>
                )}
              </View>

              {libraryGame && (
                <View style={styles.status}>
                  <Text style={styles.statusText}>
                    {STATUS_LABEL[libraryGame.status]}
                  </Text>
                </View>
              )}
            </View>
          </View>

          <Pressable
            onPress={libraryGame ? undefined : handleAdd}
            disabled={libraryGame !== undefined}
            accessibilityRole="button"
            accessibilityLabel={
              libraryGame
                ? `${game.title} ya está en tu log`
                : `Añadir ${game.title} a Mi Log`
            }
            accessibilityState={{ disabled: libraryGame !== undefined }}
            style={[
              styles.action,
              libraryGame ? styles.actionAdded : styles.actionAdd,
            ]}
          >
            <Ionicons
              name={libraryGame ? "checkmark" : "add"}
              size={15}
              color={libraryGame ? Colors.primary : Colors.background}
              accessible={false}
            />
            <Text
              style={[
                styles.actionText,
                libraryGame ? styles.actionTextAdded : styles.actionTextAdd,
              ]}
            >
              {libraryGame ? "En tu log" : "Añadir a Mi Log"}
            </Text>
          </Pressable>

          <View style={styles.rateCard}>
            <View style={styles.rateHeader}>
              <Text style={styles.rateTitle}>
                {ownReview ? "Tu nota" : "Tu reseña"}
              </Text>
              <Text style={styles.rateValue}>
                {ownReview ? `${ownReview.rating} de 5` : "Sin puntuar"}
              </Text>
            </View>

            {ownReview ? (
              <>
                <RatingInput
                  value={ownReview.rating}
                  onChange={(value) => rateGame(game.id, value)}
                />
                <Text style={styles.rateHint}>
                  Tu nota se suma al promedio del juego.
                </Text>
                <Pressable
                  onPress={() =>
                    setEditor({ review: ownReview, isNew: false })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`Editar tu reseña de ${game.title}`}
                  style={styles.rateAction}
                >
                  <Ionicons
                    name="create-outline"
                    size={13}
                    color={Colors.primary}
                    accessible={false}
                  />
                  <Text style={styles.rateActionText}>Editar reseña</Text>
                </Pressable>
              </>
            ) : canCreate ? (
              <>
                <Text style={styles.rateHint}>
                  Puntúa y escribe tu opinión en una sola reseña.
                </Text>
                <Pressable
                  onPress={() =>
                    newReview && setEditor({ review: newReview, isNew: true })
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`Escribir reseña de ${game.title}`}
                  style={styles.rateActionPrimary}
                >
                  <Ionicons
                    name="create-outline"
                    size={15}
                    color={Colors.background}
                    accessible={false}
                  />
                  <Text style={styles.rateActionPrimaryText}>
                    Escribir reseña
                  </Text>
                </Pressable>
              </>
            ) : (
              <Text style={styles.rateLimit}>
                {`Alcanzaste el límite de ${MAX_REVIEWS} reseñas. Para cambiar tu opinión, edita una de tus reseñas desde tu perfil.`}
              </Text>
            )}
          </View>

          <View style={styles.chipRow}>
            {game.genres.map((genre) => (
              <Chip key={genre} label={genre} highlight />
            ))}
          </View>

          <View style={styles.chipRow}>
            {game.platforms.map((platform) => (
              <Chip key={platform} label={platform} />
            ))}
          </View>

          <Section title="Sinopsis">
            <Text style={styles.body}>{game.synopsis}</Text>
          </Section>

          <Section title="Creadores">
            <View style={styles.chipRow}>
              {game.creators.map((creator) => (
                <Chip key={creator} label={creator} />
              ))}
            </View>
          </Section>

          <Section title="Empresa">
            <View style={styles.credits}>
              <Text style={styles.creditLabel}>Distribuye</Text>
              <Text style={styles.creditValue}>{game.publisher}</Text>
              <Text style={styles.creditLabel}>Desarrolla</Text>
              <Text style={styles.creditValue}>{game.studio}</Text>
            </View>
          </Section>

          <Section title={`Reseñas (${gameReviews.length})`}>
            {gameReviews.length === 0 ? (
              <Text style={styles.empty}>
                Todavía no hay reseñas de este juego.
              </Text>
            ) : (
              <View style={styles.reviews}>
                {gameReviews.map((review) => (
                  <ReviewCard
                    key={review.id}
                    review={review}
                    author={review.author}
                    onEdit={
                      review.id === game.id
                        ? () => setEditor({ review, isNew: false })
                        : undefined
                    }
                    onDelete={
                      review.id === game.id
                        ? () => setPendingDelete(review)
                        : undefined
                    }
                  />
                ))}
              </View>
            )}
          </Section>
        </View>
      </ScrollView>

      <ReviewEditor
        review={editor?.review ?? null}
        isNew={editor?.isNew ?? false}
        onSave={saveReview}
        onClose={() => setEditor(null)}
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
  scrollContent: {
    paddingBottom: 40,
  },
  content: {
    alignSelf: "center",
    paddingTop: 16,
    paddingHorizontal: HORIZONTAL_PADDING,
    gap: 22,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  backSpacer: {
    width: 36,
  },
  topTitle: {
    flex: 1,
    textAlign: "center",
    color: Colors.textMuted,
    fontSize: 13,
    fontWeight: "600",
  },
  hero: {
    flexDirection: "row",
    gap: 16,
  },
  cover: {
    width: 116,
    aspectRatio: 3 / 4,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  heroInfo: {
    flex: 1,
    gap: 8,
  },
  gameTitle: {
    color: Colors.text,
    fontSize: 22,
    fontWeight: "700",
    lineHeight: 27,
  },
  gameMeta: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 2,
  },
  noRating: {
    color: Colors.textMuted,
    fontSize: 12,
  },
  ratingNumber: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  ratingCount: {
    color: Colors.textMuted,
    fontSize: 11,
  },
  status: {
    alignSelf: "flex-start",
    backgroundColor: `${Colors.primary}1F`,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusText: {
    color: Colors.primary,
    fontSize: 11,
    fontWeight: "700",
  },
  action: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 12,
    paddingVertical: 13,
  },
  actionAdd: {
    backgroundColor: Colors.primary,
  },
  actionAdded: {
    backgroundColor: `${Colors.primary}1F`,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  actionText: {
    fontSize: 14,
    fontWeight: "700",
  },
  actionTextAdd: {
    color: Colors.background,
  },
  actionTextAdded: {
    color: Colors.primary,
  },
  rateCard: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 14,
    padding: 14,
    gap: 8,
  },
  rateHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  rateTitle: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  rateValue: {
    color: Colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
  },
  rateHint: {
    color: Colors.textMuted,
    fontSize: 11,
  },
  rateAction: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}1F`,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  rateActionText: {
    color: Colors.primary,
    fontSize: 12,
    fontWeight: "700",
  },
  rateActionPrimary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 11,
  },
  rateActionPrimaryText: {
    color: Colors.background,
    fontSize: 13,
    fontWeight: "700",
  },
  rateLimit: {
    color: Colors.textMuted,
    fontSize: 12,
    lineHeight: 18,
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipHighlight: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}1F`,
  },
  chipText: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: "600",
  },
  chipTextHighlight: {
    color: Colors.primary,
  },
  section: {
    gap: 10,
  },
  sectionTitle: {
    color: Colors.text,
    fontSize: 17,
    fontWeight: "600",
  },
  body: {
    color: Colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  credits: {
    gap: 3,
  },
  creditLabel: {
    color: Colors.textMuted,
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  creditValue: {
    color: Colors.text,
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 6,
  },
  reviews: {
    gap: 10,
  },
  empty: {
    color: Colors.textMuted,
    fontSize: 13,
    lineHeight: 19,
  },
  notFoundTitle: {
    color: Colors.text,
    fontSize: 19,
    fontWeight: "700",
    marginTop: 8,
  },
  notFoundText: {
    color: Colors.textMuted,
    fontSize: 13,
    textAlign: "center",
  },
  notFoundAction: {
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginTop: 8,
  },
  notFoundActionText: {
    color: Colors.background,
    fontSize: 13,
    fontWeight: "700",
  },
});
