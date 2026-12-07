import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

import { INITIAL_GAMES, INITIAL_REVIEWS } from "./library-data";
import type { LibraryStatus, LogGame, Review } from "./library-types";
import {
  createReviewRequest,
  deleteReviewRequest,
  fetchReviews,
  updateReviewRequest,
} from "./review-api";
import { removeGameReview, setGameReview } from "./review-rating";

type LibraryContextValue = {
  games: LogGame[];
  reviews: Review[];
  addGame: (game: LogGame) => void;
  updateGameStatus: (id: string, status: LibraryStatus) => void;
  rateGame: (id: string, rating: number) => Promise<void>;
  saveReview: (id: string, rating: number, text: string) => Promise<void>;
  deleteReview: (id: string) => Promise<void>;
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

/** Reemplaza una reseña por la versión canónica del servidor. */
function upsertReview(reviews: Review[], saved: Review): Review[] {
  return reviews.some((review) => review.id === saved.id)
    ? reviews.map((review) => (review.id === saved.id ? saved : review))
    : [saved, ...reviews];
}

/**
 * Deshace solo el cambio de una reseña, sin pisar otras mutaciones
 * que hayan podido ocurrir mientras la petición estaba en vuelo.
 */
function restoreReview(
  current: Review[],
  previous: Review[],
  id: string
): Review[] {
  const before = previous.find((review) => review.id === id);

  if (!before) {
    return current.filter((review) => review.id !== id);
  }

  return current.some((review) => review.id === id)
    ? current.map((review) => (review.id === id ? before : review))
    : [before, ...current];
}

function logApiFailure(action: string, error: unknown) {
  console.warn(
    `[QuestLog] No se pudo ${action}. Se restauró el estado anterior.`,
    error
  );
}

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [games, setGames] = useState<LogGame[]>(INITIAL_GAMES);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);

  // Ref para leer el estado más reciente sin depender de re-renders.
  const reviewsRef = useRef<Review[]>(reviews);
  // Evita que una carga inicial lenta pise una mutación del usuario.
  const dirtyRef = useRef(false);

  const commitReviews = useCallback((next: Review[]) => {
    reviewsRef.current = next;
    setReviews(next);
  }, []);

  useEffect(() => {
    let active = true;

    fetchReviews()
      .then((loaded) => {
        if (active && !dirtyRef.current) {
          commitReviews(loaded);
        }
      })
      .catch((error) => {
        if (active) {
          console.warn(
            "[QuestLog] No se pudieron cargar las reseñas de la API. " +
              "Se muestran las reseñas de ejemplo.",
            error
          );
        }
      });

    return () => {
      active = false;
    };
  }, [commitReviews]);

  const addGame = useCallback((game: LogGame) => {
    setGames((current) => [game, ...current]);
  }, []);

  const updateGameStatus = useCallback((id: string, status: LibraryStatus) => {
    setGames((current) =>
      current.map((game) => (game.id === id ? { ...game, status } : game))
    );
  }, []);

  const persistReview = useCallback(
    async (id: string, rating: number, text: string) => {
      const previous = reviewsRef.current;
      const optimistic = setGameReview(previous, id, rating, text);

      // Sin cambios válidos (nota inválida, límite alcanzado o mismo contenido).
      if (optimistic === previous) {
        return;
      }

      const existed = previous.some((review) => review.id === id);

      dirtyRef.current = true;
      commitReviews(optimistic);

      try {
        const saved = existed
          ? await updateReviewRequest(id, rating, text)
          : await createReviewRequest(id, rating, text);

        commitReviews(upsertReview(reviewsRef.current, saved));
      } catch (error) {
        commitReviews(restoreReview(reviewsRef.current, previous, id));
        logApiFailure(existed ? "guardar la reseña" : "crear la reseña", error);
      }
    },
    [commitReviews]
  );

  const rateGame = useCallback(
    (id: string, rating: number) => {
      const existing = reviewsRef.current.find((review) => review.id === id);

      return persistReview(id, rating, existing?.text ?? "");
    },
    [persistReview]
  );

  const saveReview = persistReview;

  const deleteReview = useCallback(
    async (id: string) => {
      const previous = reviewsRef.current;
      const optimistic = removeGameReview(previous, id);

      if (optimistic === previous) {
        return;
      }

      dirtyRef.current = true;
      commitReviews(optimistic);

      try {
        await deleteReviewRequest(id);
      } catch (error) {
        commitReviews(restoreReview(reviewsRef.current, previous, id));
        logApiFailure("borrar la reseña", error);
      }
    },
    [commitReviews]
  );

  const value = useMemo(
    () => ({
      games,
      reviews,
      addGame,
      updateGameStatus,
      rateGame,
      saveReview,
      deleteReview,
    }),
    [
      games,
      reviews,
      addGame,
      updateGameStatus,
      rateGame,
      saveReview,
      deleteReview,
    ]
  );

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const context = useContext(LibraryContext);

  if (!context) {
    throw new Error("useLibrary debe usarse dentro de <LibraryProvider>");
  }

  return context;
}
