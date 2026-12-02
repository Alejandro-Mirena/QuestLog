import { describe, expect, it } from "vitest";

import { INITIAL_REVIEWS } from "./library-data";
import { setGameRating } from "./review-rating";

describe("setGameRating", () => {
  it("crea una reseña cuando el juego no tiene nota propia", () => {
    const reviews = setGameRating(INITIAL_REVIEWS, "nightreign", 4);
    const review = reviews.find((item) => item.id === "nightreign");

    expect(review).toMatchObject({
      id: "nightreign",
      game: "Elden Ring: Nightreign",
      rating: 4,
      text: "",
    });
  });

  it("actualiza la nota existente sin duplicarla", () => {
    const reviews = setGameRating(INITIAL_REVIEWS, "silksong", 3);
    const ownReviews = reviews.filter((item) => item.id === "silksong");

    expect(ownReviews).toHaveLength(1);
    expect(ownReviews[0].rating).toBe(3);
  });

  it("edita una nota recién creada sin duplicarla", () => {
    const created = setGameRating(INITIAL_REVIEWS, "nightreign", 4);
    const edited = setGameRating(created, "nightreign", 2);
    const ownReviews = edited.filter((item) => item.id === "nightreign");

    expect(ownReviews).toHaveLength(1);
    expect(ownReviews[0].rating).toBe(2);
  });

  it("ignora ids desconocidos y notas fuera de rango", () => {
    expect(setGameRating(INITIAL_REVIEWS, "no-existe", 4)).toBe(INITIAL_REVIEWS);
    expect(setGameRating(INITIAL_REVIEWS, "silksong", 6)).toBe(INITIAL_REVIEWS);
  });
});
