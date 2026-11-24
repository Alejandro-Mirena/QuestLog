import { describe, expect, it } from "vitest";

import { INITIAL_REVIEWS } from "@/features/library/library-data";

import { averageRating, buildGameReviews } from "./game-reviews";

describe("buildGameReviews", () => {
  it("junta las reseñas propias y de la comunidad del mismo juego", () => {
    const reviews = buildGameReviews("silksong", INITIAL_REVIEWS);

    expect(reviews).toHaveLength(2);
    expect(reviews.map((review) => review.id).sort()).toEqual([
      "community-silksong",
      "silksong",
    ]);
  });

  it("no mezcla reseñas de otros juegos", () => {
    expect(buildGameReviews("balatro", INITIAL_REVIEWS)).toHaveLength(1);
  });
});

describe("averageRating", () => {
  it("deriva el promedio de las reseñas disponibles", () => {
    const reviews = buildGameReviews("silksong", INITIAL_REVIEWS);

    expect(averageRating(reviews)).toBe(5);
  });

  it("devuelve null cuando no hay reseñas", () => {
    expect(averageRating([])).toBeNull();
  });
});
