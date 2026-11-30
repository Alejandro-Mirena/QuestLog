import { describe, expect, it } from "vitest";

import {
  averageRating,
  buildGameReviews,
} from "../library/game-reviews";
import { INITIAL_REVIEWS } from "../library/library-data";
import { setGameRating } from "../library/review-rating";
import { buildPopularGames } from "./popular-games";

describe("buildPopularGames", () => {
  it("usa el mismo rating que el detalle", () => {
    const popular = buildPopularGames(INITIAL_REVIEWS);

    for (const game of popular) {
      expect(game.rating).toBe(
        averageRating(buildGameReviews(game.id, INITIAL_REVIEWS))
      );
    }
  });

  it("deja con nota a todos los populares", () => {
    const popular = buildPopularGames(INITIAL_REVIEWS);

    expect(popular.every((game) => game.rating !== null)).toBe(true);
  });

  it("reacciona cuando el usuario puntúa un juego", () => {
    const before = buildPopularGames(INITIAL_REVIEWS).find(
      (game) => game.id === "nightreign"
    );
    const reviews = setGameRating(INITIAL_REVIEWS, "nightreign", 1);
    const after = buildPopularGames(reviews).find(
      (game) => game.id === "nightreign"
    );

    expect(after?.rating).not.toBe(before?.rating);
  });

  it("no inventa una nota cuando no hay ninguna reseña", () => {
    expect(averageRating([])).toBeNull();
  });

  it("mantiene las notas de comunidad sin reseñas propias", () => {
    const popular = buildPopularGames([]);

    expect(
      popular.find((game) => game.id === "nightreign")?.rating
    ).toBe(4);
  });
});
