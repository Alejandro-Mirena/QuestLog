import { CATALOG } from "@/features/library/catalog";
import type { CatalogGame } from "@/features/library/catalog";

export type UpcomingGame = {
  id: string;
  title: string;
  releaseDate: string;
  platforms: string;
  tone: string;
};

function toISODate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

type ScheduledGame = CatalogGame & { releaseDate: string };

export const UPCOMING_GAMES: UpcomingGame[] = Object.values(CATALOG)
  .filter(
    (game): game is ScheduledGame =>
      game.releaseDate !== undefined && game.releaseDate >= toISODate(new Date())
  )
  .map((game) => ({
    id: game.id,
    title: game.title,
    releaseDate: game.releaseDate,
    platforms: game.platforms.join(" · "),
    tone: game.tone,
  }));
