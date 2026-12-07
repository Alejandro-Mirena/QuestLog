import type { StoredReview } from "./reviews";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const WEEK = 7 * DAY;

/**
 * Datos iniciales para que la app arranque con el mismo contenido de la demo.
 * Solo se escriben la primera vez; después manda el archivo data/reviews.json.
 */
export function buildSeed(now: Date = new Date()): StoredReview[] {
  const iso = (msAgo: number) =>
    new Date(now.getTime() - msAgo).toISOString();

  return [
    {
      gameId: "silksong",
      rating: 5,
      text: "La espera valió cada año. El combate es más rápido que el original y el mapa por fin respeta tu tiempo.",
      createdAt: iso(2 * DAY),
      updatedAt: iso(2 * DAY),
    },
    {
      gameId: "expedition-33",
      rating: 5,
      text: "El mejor sistema de combate por turnos que he jugado. Cada personaje aporta algo distinto y la historia no decae.",
      createdAt: iso(WEEK),
      updatedAt: iso(WEEK),
    },
    {
      gameId: "balatro",
      rating: 4,
      text: "Pensé que sería un juego corto y llevo 60 horas. Solo le falta un poco más de variedad en los jefes finales.",
      createdAt: iso(3 * WEEK),
      updatedAt: iso(3 * WEEK),
    },
  ];
}
