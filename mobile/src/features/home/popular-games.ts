import { CATALOG } from "@/features/library/catalog";

export type PopularGame = {
  id: string;
  title: string;
  genre: string;
  rating: number;
  tone: string;
};

const SEEDS: { id: string; rating: number }[] = [
  { id: "silksong", rating: 4.9 },
  { id: "hades-2", rating: 4.8 },
  { id: "expedition-33", rating: 4.8 },
  { id: "monster-hunter-wilds", rating: 4.6 },
  { id: "balatro", rating: 4.7 },
  { id: "split-fiction", rating: 4.7 },
  { id: "kingdom-come-2", rating: 4.6 },
  { id: "nightreign", rating: 4.5 },
];

export const POPULAR_GAMES: PopularGame[] = SEEDS.map(({ id, rating }) => ({
  id,
  title: CATALOG[id].title,
  genre: CATALOG[id].genres[0],
  rating,
  tone: CATALOG[id].tone,
}));
