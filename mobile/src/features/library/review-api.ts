import { CATALOG } from "./catalog";
import type { Review } from "./library-types";

/**
 * URL base de la API.
 *
 * En web y en el simulador de iOS, `127.0.0.1` apunta a tu ordenador.
 * En el emulador de Android hay que usar `10.0.2.2` y en un móvil físico
 * la IP de tu red local. Basta con definir `EXPO_PUBLIC_API_URL`, por ejemplo:
 *
 *   EXPO_PUBLIC_API_URL=http://192.168.1.40:3001/api
 */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/+$/, "") ??
  "http://127.0.0.1:3001/api";

/** Formato que devuelve el backend. */
type ReviewDto = {
  gameId: string;
  rating: number;
  text: string;
  createdAt: string;
  updatedAt: string;
};

/** Error con código estable para distinguir límite, duplicado, red, etc. */
export class ReviewApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "ReviewApiError";
  }
}

function minutesSince(iso: string): number {
  const created = Date.parse(iso);

  if (Number.isNaN(created)) {
    return 0;
  }

  return Math.max(0, Math.floor((Date.now() - created) / 60_000));
}

/**
 * Convierte la reseña del servidor al modelo de la app.
 * Devuelve `null` si el backend manda un juego que el catálogo no conoce.
 */
export function toReview(dto: ReviewDto): Review | null {
  const game = CATALOG[dto.gameId];

  if (!game) {
    return null;
  }

  return {
    id: dto.gameId,
    game: game.title,
    rating: dto.rating,
    minutesAgo: minutesSince(dto.createdAt),
    text: dto.text,
    tone: game.tone,
  };
}

function readErrorCode(payload: unknown): { code: string; message: string } {
  if (typeof payload === "object" && payload !== null) {
    const record = payload as Record<string, unknown>;

    return {
      code: typeof record.code === "string" ? record.code : "UNKNOWN_ERROR",
      message:
        typeof record.message === "string"
          ? record.message
          : "El servidor respondió con un error.",
    };
  }

  return { code: "UNKNOWN_ERROR", message: "El servidor respondió con un error." };
}

async function request<T>(path: string, init?: RequestInit): Promise<T | null> {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (init?.body) {
    headers["Content-Type"] = "application/json";
  }

  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch {
    throw new ReviewApiError(
      0,
      "NETWORK_ERROR",
      `No se pudo conectar con la API en ${API_BASE_URL}. ¿Está arrancado el backend?`
    );
  }

  if (!response.ok) {
    let payload: unknown = null;

    try {
      payload = await response.json();
    } catch {
      // El cuerpo del error no era JSON; usamos el mensaje por defecto.
    }

    const { code, message } = readErrorCode(payload);
    throw new ReviewApiError(response.status, code, message);
  }

  if (response.status === 204) {
    return null;
  }

  return (await response.json()) as T;
}

/** Lista las reseñas del usuario. */
export async function fetchReviews(): Promise<Review[]> {
  const dtos = await request<ReviewDto[]>("/reviews");

  return (dtos ?? [])
    .map(toReview)
    .filter((review): review is Review => review !== null);
}

/** Crea una reseña nueva. */
export async function createReviewRequest(
  gameId: string,
  rating: number,
  text: string
): Promise<Review> {
  const dto = await request<ReviewDto>("/reviews", {
    method: "POST",
    body: JSON.stringify({ gameId, rating, text }),
  });

  const review = dto ? toReview(dto) : null;

  if (!review) {
    throw new ReviewApiError(
      500,
      "INVALID_RESPONSE",
      "El servidor devolvió una reseña que el catálogo no reconoce."
    );
  }

  return review;
}

/** Edita una reseña existente. */
export async function updateReviewRequest(
  gameId: string,
  rating: number,
  text: string
): Promise<Review> {
  const dto = await request<ReviewDto>(`/reviews/${encodeURIComponent(gameId)}`, {
    method: "PUT",
    body: JSON.stringify({ rating, text }),
  });

  const review = dto ? toReview(dto) : null;

  if (!review) {
    throw new ReviewApiError(
      500,
      "INVALID_RESPONSE",
      "El servidor devolvió una reseña que el catálogo no reconoce."
    );
  }

  return review;
}

/** Borra la reseña de un juego. */
export async function deleteReviewRequest(gameId: string): Promise<void> {
  await request<null>(`/reviews/${encodeURIComponent(gameId)}`, {
    method: "DELETE",
  });
}
