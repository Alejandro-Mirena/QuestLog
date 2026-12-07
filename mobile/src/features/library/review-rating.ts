import { CATALOG } from "./catalog";
import type { Review } from "./library-types";

/** Máximo de reseñas propias que puede tener un usuario. */
export const MAX_REVIEWS = 3;

/** Las reseñas de comunidad usan ids que no están en el catálogo. */
export function isOwnReview(review: Review): boolean {
  return review.id in CATALOG;
}

export function countOwnReviews(reviews: Review[]): number {
  return reviews.filter(isOwnReview).length;
}

export function canCreateReview(reviews: Review[]): boolean {
  return countOwnReviews(reviews) < MAX_REVIEWS;
}

export function removeGameReview(reviews: Review[], id: string): Review[] {
  const existing = reviews.find((review) => review.id === id);

  if (!existing || !isOwnReview(existing)) {
    return reviews;
  }

  return reviews.filter((review) => review.id !== id);
}

export function setGameReview(
  reviews: Review[],
  id: string,
  rating: number,
  text: string
): Review[] {
  const game = CATALOG[id];

  if (!game || rating < 1 || rating > 5) {
    return reviews;
  }

  const trimmed = text.trim();
  const existing = reviews.find((review) => review.id === id);

  if (!existing) {
    // Editar siempre está permitido; crear respeta el límite por usuario.
    if (!canCreateReview(reviews)) {
      return reviews;
    }

    return [
      {
        id,
        game: game.title,
        rating,
        minutesAgo: 0,
        text: trimmed,
        tone: game.tone,
      },
      ...reviews,
    ];
  }

  if (existing.rating === rating && existing.text === trimmed) {
    return reviews;
  }

  return reviews.map((review) =>
    review.id === id ? { ...review, rating, text: trimmed } : review
  );
}

export function setGameRating(
  reviews: Review[],
  id: string,
  rating: number
): Review[] {
  const existing = reviews.find((review) => review.id === id);

  return setGameReview(reviews, id, rating, existing?.text ?? "");
}
