import { CATALOG } from "@/features/library/catalog";
import {
  averageRating,
  buildGameReviews,
} from "@/features/library/game-reviews";
import type { Review } from "@/features/library/library-types";

export type PopularGame = {
  id: string;
  title: string;
  genre: string;
  rating: number | null;
  tone: string;
};

const SEEDS: { id: string }[] = [
  { id: "silksong" },
  { id: "hades-2" },
  { id: "expedition-33" },
  { id: "monster-hunter-wilds" },
  { id: "balatro" },
  { id: "split-fiction" },
  { id: "kingdom-come-2" },
  { id: "nightreign" },
];

export function buildPopularGames(reviews: Review[]): PopularGame[] {
  return SEEDS.map(({ id }) => ({
    id,
    title: CATALOG[id].title,
    genre: CATALOG[id].genres[0],
    rating: averageRating(buildGameReviews(id, reviews)),
    tone: CATALOG[id].tone,
  }));
}
