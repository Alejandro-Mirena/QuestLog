import { describe, expect, it } from "vitest";

import { computeLibraryStats } from "./library-stats";
import type { LogGame, Review } from "./library-types";

function makeGame(id: string, status: LogGame["status"], hoursPlayed: number): LogGame {
  return {
    id,
    title: id,
    status,
    tone: "#000000",
    hoursPlayed,
    studio: "Studio",
    genres: [],
    platforms: [],
    year: 2025,
  };
}

function makeReview(id: string): Review {
  return {
    id,
    game: id,
    rating: 5,
    minutesAgo: 60,
    text: "",
    tone: "#000000",
  };
}

describe("computeLibraryStats", () => {
  it("devuelve todo a cero con listas vacías", () => {
    expect(computeLibraryStats([], [])).toEqual({
      totalGames: 0,
      playing: 0,
      completed: 0,
      backlog: 0,
      dropped: 0,
      reviews: 0,
      hours: 0,
    });
  });

  it("deriva estados, reseñas y horas del estado", () => {
    const games = [
      makeGame("a", "playing", 12),
      makeGame("b", "completed", 30),
      makeGame("c", "completed", 8),
      makeGame("d", "backlog", 0),
      makeGame("e", "dropped", 4),
    ];

    expect(computeLibraryStats(games, [makeReview("a"), makeReview("b")])).toEqual({
      totalGames: 5,
      playing: 1,
      completed: 2,
      backlog: 1,
      dropped: 1,
      reviews: 2,
      hours: 54,
    });
  });

  it("no muta las listas de entrada", () => {
    const games = [makeGame("a", "playing", 1)];
    const before = JSON.stringify(games);

    computeLibraryStats(games, []);

    expect(JSON.stringify(games)).toBe(before);
  });
});
