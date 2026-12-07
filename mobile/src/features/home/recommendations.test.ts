import { describe, expect, it } from "vitest";

import { CATALOG } from "@/features/library/catalog";
import { INITIAL_GAMES } from "@/features/library/library-data";
import type { LogGame } from "@/features/library/library-types";

import { buildRecommendations } from "./recommendations";

function makeGame(overrides: Partial<LogGame> & { genres: string[] }): LogGame {
  return {
    id: "juego-de-prueba",
    title: "Juego de prueba",
    status: "playing",
    tone: "#000000",
    hoursPlayed: 10,
    studio: "Estudio",
    platforms: ["PC"],
    year: 2025,
    ...overrides,
  };
}

describe("buildRecommendations", () => {
  it("excluye los juegos que ya están en la biblioteca", () => {
    const recommendations = buildRecommendations(
      INITIAL_GAMES,
      [],
      10,
    );
    const libraryIds = new Set(INITIAL_GAMES.map((game) => game.id));

    expect(recommendations.length).toBeGreaterThan(0);
    expect(
      recommendations.every((game) => !libraryIds.has(game.id)),
    ).toBe(true);
  });

  it("solo recomienda juegos con algún género en común", () => {
    const recommendations = buildRecommendations(INITIAL_GAMES, [], 10);
    const libraryGenres = new Set(
      INITIAL_GAMES.flatMap((game) => game.genres),
    );

    expect(
      recommendations.every((game) => libraryGenres.has(game.match)),
    ).toBe(true);
    expect(
      recommendations.every((game) =>
        CATALOG[game.id].genres.includes(game.match),
      ),
    ).toBe(true);
  });

  it("prioriza los géneros que más pesan en la biblioteca", () => {
    const library = [
      makeGame({ id: "rpg", status: "playing", genres: ["RPG"] }),
      makeGame({ id: "accion", status: "backlog", genres: ["Acción"] }),
    ];
    const recommendations = buildRecommendations(library, [], 5);

    expect(recommendations.length).toBeGreaterThan(0);
    expect(recommendations[0].match).toBe("RPG");
  });

  it("no recomienda juegos que todavía no han salido", () => {
    const today = new Date(2026, 11, 7);
    const recommendations = buildRecommendations(
      INITIAL_GAMES,
      [],
      20,
      today,
    );

    expect(
      recommendations.every((game) => {
        const releaseDate = CATALOG[game.id].releaseDate;
        return releaseDate === undefined || releaseDate <= "2026-12-07";
      }),
    ).toBe(true);
    expect(recommendations.some((game) => game.id === "professor-layton")).toBe(
      false,
    );
    expect(recommendations.some((game) => game.id === "path-of-exile-2")).toBe(
      false,
    );
  });

  it("no recomienda nada si la biblioteca está vacía", () => {
    expect(buildRecommendations([], [])).toEqual([]);
  });

  it("no recomienda nada si ya tienes todo el catálogo", () => {
    const allGames: LogGame[] = Object.values(CATALOG).map((game) => ({
      ...game,
      status: "backlog",
      hoursPlayed: 0,
    }));

    expect(buildRecommendations(allGames, [])).toEqual([]);
  });

  it("respeta el límite solicitado", () => {
    expect(buildRecommendations(INITIAL_GAMES, [], 2)).toHaveLength(2);
    expect(buildRecommendations(INITIAL_GAMES, [], 0)).toEqual([]);
  });
});
