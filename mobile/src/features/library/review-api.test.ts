import { afterEach, describe, expect, it, vi } from "vitest";

import { CATALOG } from "./catalog";
import { toReview } from "./review-api";

const NOW = Date.UTC(2026, 11, 7, 12, 0, 0);
const DAY_IN_MINUTES = 24 * 60;

afterEach(() => {
  vi.useRealTimers();
});

describe("toReview", () => {
  it("mapea la reseña del servidor al modelo de la app", () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);

    const review = toReview({
      gameId: "silksong",
      rating: 5,
      text: "Muy bueno",
      createdAt: new Date(NOW - 2 * DAY_IN_MINUTES * 60_000).toISOString(),
      updatedAt: new Date(NOW - 2 * DAY_IN_MINUTES * 60_000).toISOString(),
    });

    expect(review).toEqual({
      id: "silksong",
      game: CATALOG.silksong.title,
      rating: 5,
      minutesAgo: 2 * DAY_IN_MINUTES,
      text: "Muy bueno",
      tone: CATALOG.silksong.tone,
    });
  });

  it("ignora juegos que no están en el catálogo", () => {
    expect(
      toReview({
        gameId: "juego-inexistente",
        rating: 3,
        text: "",
        createdAt: new Date(NOW).toISOString(),
        updatedAt: new Date(NOW).toISOString(),
      })
    ).toBeNull();
  });

  it("usa 0 minutos si la fecha de creación no es válida", () => {
    const review = toReview({
      gameId: "balatro",
      rating: 4,
      text: "",
      createdAt: "no-es-una-fecha",
      updatedAt: "no-es-una-fecha",
    });

    expect(review?.minutesAgo).toBe(0);
  });
});
