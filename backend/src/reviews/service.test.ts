import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  createReview,
  deleteReview,
  MAX_REVIEWS,
  MAX_TEXT_LENGTH,
  parseReviewFields,
  ReviewError,
  sortReviews,
  updateReview,
} from "./service";
import type { StoredReview } from "./service";
import { ReviewStore } from "./store";

const BASE_TIME = Date.UTC(2026, 0, 1, 12, 0, 0);
const DAY = 24 * 60 * 60 * 1000;

function makeReview(gameId: string, daysAgo: number): StoredReview {
  const iso = new Date(BASE_TIME - daysAgo * DAY).toISOString();

  return {
    gameId,
    rating: 4,
    text: `Reseña de ${gameId}`,
    createdAt: iso,
    updatedAt: iso,
  };
}

function makeSeed(): StoredReview[] {
  return [
    makeReview("silksong", 2),
    makeReview("expedition-33", 7),
    makeReview("balatro", 21),
  ];
}

function expectReviewError(fn: () => unknown, code: string) {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(ReviewError);
    expect((error as ReviewError).code).toBe(code);
    return;
  }

  throw new Error(`Se esperaba un ReviewError con código ${code}`);
}

describe("parseReviewFields", () => {
  it("recorta el texto y acepta un comentario vacío", () => {
    expect(parseReviewFields({ rating: 4, text: "  hola  " })).toEqual({
      rating: 4,
      text: "hola",
    });
    expect(parseReviewFields({ rating: 3 })).toEqual({ rating: 3, text: "" });
  });

  it("rechaza notas fuera de rango o no enteras", () => {
    for (const rating of [0, 6, 2.5, "4", null]) {
      expectReviewError(
        () => parseReviewFields({ rating }),
        "INVALID_RATING"
      );
    }
  });

  it("rechaza comentarios que no son texto o son demasiado largos", () => {
    expectReviewError(
      () => parseReviewFields({ rating: 4, text: 123 }),
      "INVALID_TEXT"
    );
    expectReviewError(
      () =>
        parseReviewFields({
          rating: 4,
          text: "x".repeat(MAX_TEXT_LENGTH + 1),
        }),
      "TEXT_TOO_LONG"
    );
  });

  it("rechaza cuerpos que no son objetos", () => {
    expectReviewError(() => parseReviewFields(null), "INVALID_BODY");
  });
});

describe("createReview", () => {
  it("crea la reseña más reciente al principio", () => {
    const now = new Date(BASE_TIME);
    const reviews = createReview(
      makeSeed().slice(0, 2),
      "hades-2",
      { rating: 5, text: "Muy buena" },
      now
    );

    expect(reviews[0]).toEqual({
      gameId: "hades-2",
      rating: 5,
      text: "Muy buena",
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    });
    expect(reviews).toHaveLength(3);
  });

  it("no permite dos reseñas del mismo juego", () => {
    expectReviewError(
      () => createReview(makeSeed(), "silksong", { rating: 3, text: "" }),
      "REVIEW_EXISTS"
    );
  });

  it("no permite pasar del límite", () => {
    expectReviewError(
      () => createReview(makeSeed(), "hades-2", { rating: 3, text: "" }),
      "LIMIT_REACHED"
    );
    expect(MAX_REVIEWS).toBe(3);
  });
});

describe("updateReview", () => {
  it("cambia nota y texto conservando la fecha de creación", () => {
    const now = new Date(BASE_TIME + DAY);
    const before = makeSeed();
    const reviews = updateReview(
      before,
      "balatro",
      { rating: 2, text: "  Mejoró  " },
      now
    );
    const updated = reviews.find((review) => review.gameId === "balatro");
    const original = before.find((review) => review.gameId === "balatro");

    expect(updated).toMatchObject({ rating: 2, text: "Mejoró" });
    expect(updated?.createdAt).toBe(original?.createdAt);
    expect(updated?.updatedAt).toBe(now.toISOString());
  });

  it("falla si la reseña no existe", () => {
    expectReviewError(
      () => updateReview(makeSeed(), "hades-2", { rating: 3, text: "" }),
      "REVIEW_NOT_FOUND"
    );
  });
});

describe("deleteReview", () => {
  it("elimina la reseña del juego indicado", () => {
    const reviews = deleteReview(makeSeed(), "balatro");

    expect(reviews).toHaveLength(2);
    expect(reviews.some((review) => review.gameId === "balatro")).toBe(false);
  });

  it("falla si la reseña no existe", () => {
    expectReviewError(
      () => deleteReview(makeSeed(), "hades-2"),
      "REVIEW_NOT_FOUND"
    );
  });
});

describe("sortReviews", () => {
  it("ordena de más reciente a más antigua sin mutar el arreglo", () => {
    const reviews = makeSeed();
    const sorted = sortReviews(reviews);

    expect(sorted.map((review) => review.gameId)).toEqual([
      "silksong",
      "expedition-33",
      "balatro",
    ]);
    expect(reviews[0].gameId).toBe("silksong");
  });
});

describe("ReviewStore", () => {
  it("persiste los cambios en disco y los recupera al reiniciar", () => {
    const dir = mkdtempSync(join(tmpdir(), "questlog-"));
    const file = join(dir, "reviews.json");

    try {
      const store = new ReviewStore(file, makeSeed());
      store.remove("balatro");
      store.create("hades-2", { rating: 5, text: "Nueva" });

      const reloaded = new ReviewStore(file);

      expect(reloaded.list().map((review) => review.gameId)).toEqual([
        "hades-2",
        "silksong",
        "expedition-33",
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
