import type { CatalogGame } from "@/features/library/catalog";

export const BEFORE_YEAR_LABEL = "Antes";
export const BEFORE_YEAR_LIMIT = 2023;

export type FilterOptions = {
  genres: string[];
  platforms: string[];
  years: string[];
};

export function buildFilterOptions(games: CatalogGame[]): FilterOptions {
  const genres = new Set<string>();
  const platforms = new Set<string>();
  const years = new Set<number>();

  for (const game of games) {
    for (const genre of game.genres) {
      genres.add(genre);
    }

    for (const platform of game.platforms) {
      platforms.add(platform);
    }

    years.add(game.year);
  }

  const sortedYears = [...years].sort((a, b) => b - a);
  const explicitYears = sortedYears
    .filter((year) => year >= BEFORE_YEAR_LIMIT)
    .map(String);
  const hasOlderGames = sortedYears.some((year) => year < BEFORE_YEAR_LIMIT);

  return {
    genres: [...genres].sort((a, b) => a.localeCompare(b, "es")),
    platforms: [...platforms].sort((a, b) => a.localeCompare(b, "es")),
    years: hasOlderGames
      ? [...explicitYears, BEFORE_YEAR_LABEL]
      : explicitYears,
  };
}
