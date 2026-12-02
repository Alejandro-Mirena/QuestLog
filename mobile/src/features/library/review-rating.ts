import { CATALOG } from "./catalog";
import type { Review } from "./library-types";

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

  if (existing) {
    if (existing.rating === rating && existing.text === trimmed) {
      return reviews;
    }

    return reviews.map((review) =>
      review.id === id ? { ...review, rating, text: trimmed } : review
    );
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

export function setGameRating(
  reviews: Review[],
  id: string,
  rating: number
): Review[] {
  const existing = reviews.find((review) => review.id === id);

  return setGameReview(reviews, id, rating, existing?.text ?? "");
}
