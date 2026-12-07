import { CATALOG } from "@/features/library/catalog";
import type { CatalogGame } from "@/features/library/catalog";
import {
  averageRating,
  buildGameReviews,
} from "@/features/library/game-reviews";
import type {
  LibraryStatus,
  LogGame,
  Review,
} from "@/features/library/library-types";

export type Recommendation = {
  id: string;
  title: string;
  /** Género del catálogo que coincide con tus gustos. */
  match: string;
  rating: number | null;
  tone: string;
};

/**
 * Cuánto pesa cada estado al construir tu perfil de gustos.
 * Lo que estás jugando dice más de ti que lo que tienes abandonado.
 */
const STATUS_WEIGHT: Record<LibraryStatus, number> = {
  playing: 3,
  completed: 2,
  backlog: 1,
  dropped: 0,
};

const DEFAULT_LIMIT = 6;

type ScoredRecommendation = {
  recommendation: Recommendation;
  score: number;
  year: number;
};

/**
 * Construye afinidad por género a partir de los juegos del usuario.
 * Ejemplo: si tienes tres RPG y dos de acción, "RPG" pesará más.
 */
function buildGenreAffinity(games: LogGame[]): Map<string, number> {
  const affinity = new Map<string, number>();

  for (const game of games) {
    const weight = STATUS_WEIGHT[game.status];

    if (weight === 0) {
      continue;
    }

    for (const genre of game.genres) {
      affinity.set(genre, (affinity.get(genre) ?? 0) + weight);
    }
  }

  return affinity;
}

function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/** No recomendamos juegos que todavía no se pueden jugar. */
function isReleased(game: CatalogGame, today: string): boolean {
  return game.releaseDate === undefined || game.releaseDate <= today;
}

/**
 * Devuelve los juegos del catálogo que no están en la biblioteca,
 * ordenados por cuánto encajan con los géneros que más juegas.
 *
 * Un juego sin géneros en común no se recomienda: es mejor una lista
 * corta y relevante que rellenar con cualquier cosa.
 */
export function buildRecommendations(
  games: LogGame[],
  reviews: Review[],
  limit: number = DEFAULT_LIMIT,
  now: Date = new Date(),
): Recommendation[] {
  if (limit <= 0) {
    return [];
  }

  const affinity = buildGenreAffinity(games);
  const libraryIds = new Set(games.map((game) => game.id));
  const today = toISODate(now);
  const scored: ScoredRecommendation[] = [];

  for (const game of Object.values(CATALOG)) {
    if (libraryIds.has(game.id) || !isReleased(game, today)) {
      continue;
    }

    let score = 0;
    let bestGenre: string | null = null;
    let bestGenreScore = 0;

    for (const genre of game.genres) {
      const genreScore = affinity.get(genre) ?? 0;

      score += genreScore;

      if (genreScore > bestGenreScore) {
        bestGenre = genre;
        bestGenreScore = genreScore;
      }
    }

    if (bestGenre === null || score === 0) {
      continue;
    }

    scored.push({
      score,
      year: game.year,
      recommendation: {
        id: game.id,
        title: game.title,
        match: bestGenre,
        rating: averageRating(buildGameReviews(game.id, reviews)),
        tone: game.tone,
      },
    });
  }

  return scored
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.year - a.year ||
        a.recommendation.title.localeCompare(b.recommendation.title),
    )
    .slice(0, limit)
    .map(({ recommendation }) => recommendation);
}
