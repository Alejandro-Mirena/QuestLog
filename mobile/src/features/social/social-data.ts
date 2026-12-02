import { Colors } from "@/constants/colors";
import { CURRENT_USER } from "@/constants/user";
import { CATALOG } from "@/features/library/catalog";
import type {
  LibraryStatus,
  LogGame,
  Review,
} from "@/features/library/library-types";
import { DAY, HOUR } from "@/lib/relative-time";

import type {
  ActivityAuthor,
  ActivityEvent,
  CommunityReview,
  Friend,
  FriendGame,
  FriendSummary,
  Recommendation,
} from "./social-types";

export const ALEX: ActivityAuthor = {
  name: "Tú",
  handle: CURRENT_USER.handle,
  tone: Colors.primary,
};

const ANA: ActivityAuthor = {
  name: "Ana",
  handle: "@anaplays",
  tone: Colors.secondary,
};

const MARCOS: ActivityAuthor = {
  name: "Marcos",
  handle: "@marcosplays",
  tone: Colors.rating,
};

const LUCIA: ActivityAuthor = {
  name: "Lucía",
  handle: "@luciajuega",
  tone: Colors.danger,
};

const COMMUNITY_EVENTS: ActivityEvent[] = [
  {
    id: "ana-silksong",
    type: "completed",
    author: ANA,
    game: "Hollow Knight: Silksong",
    tone: "#123038",
    minutesAgo: 2 * HOUR,
    rating: 5,
  },
  {
    id: "marcos-hades",
    type: "started",
    author: MARCOS,
    game: "Hades II",
    tone: "#2A2233",
    minutesAgo: 5 * HOUR,
  },
  {
    id: "lucia-balatro",
    type: "review",
    author: LUCIA,
    game: "Balatro",
    tone: "#2C2230",
    minutesAgo: DAY,
    rating: 5,
    quote: "Llevo 80 horas y todavía descubro combinaciones nuevas.",
  },
  {
    id: "ana-stardew",
    type: "hours",
    author: ANA,
    game: "Stardew Valley",
    tone: "#1D2C24",
    minutesAgo: 2 * DAY,
    hours: 120,
  },
  {
    id: "marcos-expedition",
    type: "completed",
    author: MARCOS,
    game: "Clair Obscur: Expedition 33",
    tone: "#1B2A36",
    minutesAgo: 4 * DAY,
    rating: 4,
  },
];

export const COMMUNITY_REVIEWS: CommunityReview[] = [
  {
    id: "community-silksong",
    gameId: "silksong",
    author: ANA,
    game: CATALOG.silksong.title,
    rating: 5,
    minutesAgo: 4 * HOUR,
    text: "El combate es rapidísimo y el mapa por fin respeta tu tiempo. Mejoró todo lo bueno del original.",
    tone: CATALOG.silksong.tone,
    likes: 12,
  },
  {
    id: "community-expedition",
    gameId: "expedition-33",
    author: MARCOS,
    game: CATALOG["expedition-33"].title,
    rating: 4,
    minutesAgo: DAY,
    text: "Un sistema de turnos con esquivas y paradas. Cada personaje aporta algo distinto al equipo.",
    tone: CATALOG["expedition-33"].tone,
    likes: 8,
  },
  {
    id: "community-hades",
    gameId: "hades-2",
    author: LUCIA,
    game: CATALOG["hades-2"].title,
    rating: 5,
    minutesAgo: 3 * DAY,
    text: "La nueva protagonista tiene un ritmo propio y la música vuelve a estar a la altura del mito.",
    tone: CATALOG["hades-2"].tone,
    likes: 5,
  },
  {
    id: "community-wilds",
    gameId: "monster-hunter-wilds",
    author: MARCOS,
    game: CATALOG["monster-hunter-wilds"].title,
    rating: 4,
    minutesAgo: 5 * DAY,
    text: "El desierto cambia cada expedición y las cacerías se sienten vivas. Al online todavía le falta estabilidad.",
    tone: CATALOG["monster-hunter-wilds"].tone,
    likes: 6,
  },
  {
    id: "community-split",
    gameId: "split-fiction",
    author: ANA,
    game: CATALOG["split-fiction"].title,
    rating: 5,
    minutesAgo: 6 * DAY,
    text: "Cada nivel inventa una mecánica nueva. Es el cooperativo más divertido que he jugado en años.",
    tone: CATALOG["split-fiction"].tone,
    likes: 9,
  },
  {
    id: "community-kingdom",
    gameId: "kingdom-come-2",
    author: LUCIA,
    game: CATALOG["kingdom-come-2"].title,
    rating: 4,
    minutesAgo: 7 * DAY,
    text: "La Bohemia medieval se siente real y las decisiones pesan. Algunos sistemas todavía piden paciencia.",
    tone: CATALOG["kingdom-come-2"].tone,
    likes: 4,
  },
  {
    id: "community-nightreign",
    gameId: "nightreign",
    author: MARCOS,
    game: CATALOG.nightreign.title,
    rating: 4,
    minutesAgo: 8 * DAY,
    text: "Las partidas son cortas e intensas, y cada jefe obliga a coordinarse. Ideal para sesiones rápidas.",
    tone: CATALOG.nightreign.tone,
    likes: 7,
  },
];

function makeRecommendation(
  id: string,
  author: ActivityAuthor,
  note: string
): Recommendation {
  return {
    id: `rec-${id}`,
    author,
    game: { ...CATALOG[id], status: "backlog", hoursPlayed: 0 },
    note,
  };
}

export const RECOMMENDATIONS: Recommendation[] = [
  makeRecommendation(
    "elden-ring",
    MARCOS,
    "Si te gustaron los jefes de Nightreign, este es el lugar donde empezó todo."
  ),
  makeRecommendation(
    "cuphead",
    ANA,
    "Duro, precioso y con una banda sonora que no se te quita de la cabeza."
  ),
  makeRecommendation(
    "celeste",
    LUCIA,
    "Cada vez que muero aprendo algo. Es corto y deja huella."
  ),
];

function game(title: string, status: LibraryStatus): FriendGame {
  return { title, status };
}

const FRIENDS: Friend[] = [
  {
    id: "ana",
    author: ANA,
    games: [
      game("Hollow Knight: Silksong", "completed"),
      game("Balatro", "playing"),
      game("Stardew Valley", "playing"),
      game("Cuphead", "completed"),
      game("Celeste", "completed"),
    ],
  },
  {
    id: "marcos",
    author: MARCOS,
    games: [
      game("Hades II", "playing"),
      game("Clair Obscur: Expedition 33", "completed"),
      game("Split Fiction", "completed"),
      game("Monster Hunter Wilds", "backlog"),
      game("Elden Ring", "completed"),
      game("Sekiro: Shadows Die Twice", "completed"),
    ],
  },
  {
    id: "lucia",
    author: LUCIA,
    games: [
      game("Balatro", "completed"),
      game("Cyberpunk 2077", "completed"),
      game("Persona 5 Royal", "playing"),
      game("Dead Cells", "completed"),
      game("It Takes Two", "backlog"),
    ],
  },
];

export function buildActivityFeed(
  games: LogGame[],
  reviews: Review[]
): ActivityEvent[] {
  const ownReviews: ActivityEvent[] = reviews.map((review) => ({
    id: `own-review-${review.id}`,
    type: "review" as const,
    author: ALEX,
    game: review.game,
    tone: review.tone,
    minutesAgo: review.minutesAgo,
    rating: review.rating,
    quote: review.text,
    reviewId: review.id,
  }));

  const reviewedIds = new Set(reviews.map((review) => review.id));

  const ownCompleted: ActivityEvent[] = games
    .filter((game) => game.status === "completed" && !reviewedIds.has(game.id))
    .map((game, index) => ({
      id: `own-completed-${game.id}`,
      type: "completed" as const,
      author: ALEX,
      game: game.title,
      tone: game.tone,
      minutesAgo: (index + 2) * DAY,
    }));

  return [...COMMUNITY_EVENTS, ...ownReviews, ...ownCompleted].sort(
    (a, b) => a.minutesAgo - b.minutesAgo
  );
}

export function buildFriendSummaries(games: LogGame[]): FriendSummary[] {
  const ownTitles = new Set(games.map((item) => item.title));

  return FRIENDS.map((friend) => ({
    friend,
    total: friend.games.length,
    completed: friend.games.filter((item) => item.status === "completed").length,
    inCommon: friend.games.filter((item) => ownTitles.has(item.title)).length,
  }));
}
