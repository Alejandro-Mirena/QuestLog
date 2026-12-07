import { describe, expect, it } from "vitest";

import { INITIAL_REVIEWS } from "./library-data";
import type { Review } from "./library-types";
import {
  canCreateReview,
  countOwnReviews,
  MAX_REVIEWS,
  removeGameReview,
  setGameRating,
  setGameReview,
} from "./review-rating";

/** Base con hueco para crear una reseña nueva. */
const WITH_ROOM = INITIAL_REVIEWS.slice(0, MAX_REVIEWS - 1);

/** Construye un estado con el máximo de reseñas propias. */
function buildAtLimit(): Review[] {
  return ["silksong", "expedition-33", "balatro"].reduce(
    (reviews, id) => setGameReview(reviews, id, 4, ""),
    [] as Review[]
  );
}

describe("setGameReview", () => {
  it("crea una reseña con nota y texto", () => {
    const reviews = setGameReview(
      WITH_ROOM,
      "nightreign",
      5,
      "  Las partidas son intensas.  "
    );
    const review = reviews.find((item) => item.id === "nightreign");

    expect(review).toMatchObject({
      id: "nightreign",
      game: "Elden Ring: Nightreign",
      rating: 5,
      text: "Las partidas son intensas.",
      minutesAgo: 0,
    });
  });

  it("edita la nota y el texto sin duplicar la reseña", () => {
    const reviews = setGameReview(INITIAL_REVIEWS, "silksong", 3, "Ahora me gusta más.");
    const ownReviews = reviews.filter((item) => item.id === "silksong");

    expect(ownReviews).toHaveLength(1);
    expect(ownReviews[0]).toMatchObject({
      rating: 3,
      text: "Ahora me gusta más.",
    });
  });

  it("conserva la fecha original de la reseña", () => {
    const before = INITIAL_REVIEWS.find((item) => item.id === "silksong");
    const reviews = setGameReview(INITIAL_REVIEWS, "silksong", 4, "Texto nuevo");
    const after = reviews.find((item) => item.id === "silksong");

    expect(after?.minutesAgo).toBe(before?.minutesAgo);
  });

  it("ignora ids desconocidos y notas fuera de rango", () => {
    expect(
      setGameReview(INITIAL_REVIEWS, "no-existe", 4, "Texto")
    ).toBe(INITIAL_REVIEWS);
    expect(setGameReview(INITIAL_REVIEWS, "silksong", 6, "Texto")).toBe(
      INITIAL_REVIEWS
    );
  });
});

describe("límite de reseñas por usuario", () => {
  it(`cuenta como máximo ${MAX_REVIEWS} reseñas propias`, () => {
    expect(countOwnReviews(INITIAL_REVIEWS)).toBe(MAX_REVIEWS);
    expect(canCreateReview(INITIAL_REVIEWS)).toBe(false);
    expect(canCreateReview(WITH_ROOM)).toBe(true);
  });

  it("no crea una reseña nueva cuando se alcanzó el límite", () => {
    const atLimit = buildAtLimit();

    expect(setGameReview(atLimit, "nightreign", 5, "Otra más")).toBe(atLimit);
    expect(setGameRating(atLimit, "nightreign", 5)).toBe(atLimit);
  });

  it("sigue permitiendo editar una reseña existente con el límite alcanzado", () => {
    const atLimit = buildAtLimit();
    const edited = setGameReview(atLimit, "silksong", 2, "Cambio mi opinión");
    const review = edited.find((item) => item.id === "silksong");

    expect(review).toMatchObject({ rating: 2, text: "Cambio mi opinión" });
    expect(edited).toHaveLength(MAX_REVIEWS);
  });
});

describe("removeGameReview", () => {
  it("borra una reseña propia y libera un cupo", () => {
    const reviews = removeGameReview(INITIAL_REVIEWS, "balatro");

    expect(reviews).toHaveLength(MAX_REVIEWS - 1);
    expect(reviews.some((review) => review.id === "balatro")).toBe(false);
    expect(canCreateReview(reviews)).toBe(true);
  });

  it("ignora ids desconocidos sin tocar el estado", () => {
    expect(removeGameReview(INITIAL_REVIEWS, "no-existe")).toBe(INITIAL_REVIEWS);
  });
});

describe("setGameRating", () => {
  it("crea una reseña sin texto cuando el juego no tiene nota propia", () => {
    const reviews = setGameRating(WITH_ROOM, "nightreign", 4);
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

  it("conserva el texto existente al cambiar solo la nota", () => {
    const before = INITIAL_REVIEWS.find((item) => item.id === "silksong");
    const reviews = setGameRating(INITIAL_REVIEWS, "silksong", 2);
    const after = reviews.find((item) => item.id === "silksong");

    expect(after?.text).toBe(before?.text);
  });

  it("edita una nota recién creada sin duplicarla", () => {
    const created = setGameRating(WITH_ROOM, "nightreign", 4);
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
