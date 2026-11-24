import type { Review } from "@/features/library/library-types";
import { ALEX, COMMUNITY_REVIEWS } from "@/features/social/social-data";
import type { ActivityAuthor } from "@/features/social/social-types";

export type GameReview = Review & { author: ActivityAuthor };

export function buildGameReviews(id: string, reviews: Review[]): GameReview[] {
  const ownReviews: GameReview[] = reviews
    .filter((review) => review.id === id)
    .map((review) => ({ ...review, author: ALEX }));

  const communityReviews: GameReview[] = COMMUNITY_REVIEWS.filter(
    (review) => review.gameId === id
  ).map((review) => ({
    id: review.id,
    game: review.game,
    rating: review.rating,
    minutesAgo: review.minutesAgo,
    text: review.text,
    tone: review.tone,
    author: review.author,
  }));

  return [...ownReviews, ...communityReviews].sort(
    (a, b) => a.minutesAgo - b.minutesAgo
  );
}

export function averageRating(reviews: GameReview[]): number | null {
  if (reviews.length === 0) {
    return null;
  }

  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  return total / reviews.length;
}
