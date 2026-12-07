/**
 * Ids válidos del catálogo. La app móvil tiene el catálogo completo;
 * el backend solo necesita saber qué ids existen para rechazar datos basura.
 */
export const GAME_IDS = new Set<string>([
  "silksong",
  "hades-2",
  "balatro",
  "stardew-valley",
  "expedition-33",
  "split-fiction",
  "cyberpunk-2077",
  "hollow-knight",
  "monster-hunter-wilds",
  "kingdom-come-2",
  "persona-5-royal",
  "metaphor-refantazio",
  "nightreign",
  "dark-souls-3",
  "anthem",
  "gta-6",
  "gothic-3-classic",
  "hela",
  "rayman-legends-retold",
  "dragon-quest-monsters",
  "dawn-of-war-4",
  "professor-layton",
  "path-of-exile-2",
  "elden-ring",
  "cuphead",
  "celeste",
]);

export function isKnownGame(gameId: unknown): gameId is string {
  return typeof gameId === "string" && GAME_IDS.has(gameId);
}
