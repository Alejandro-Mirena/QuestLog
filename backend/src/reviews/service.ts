export const MAX_REVIEWS = 3;
export const MAX_TEXT_LENGTH = 500;

/** Formato que se guarda en disco. */
export type StoredReview = {
  gameId: string;
  rating: number;
  text: string;
  createdAt: string;
  updatedAt: string;
};

/** Datos que acepta la API para crear o editar. */
export type ReviewFields = {
  rating: number;
  text: string;
};

/**
 * Error de negocio con código HTTP y código estable para que el cliente
 * pueda distinguir, por ejemplo, "límite alcanzado" de "datos inválidos".
 */
export class ReviewError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "ReviewError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Valida y normaliza el cuerpo de una petición.
 * El texto es opcional: si no llega, se guarda como cadena vacía.
 */
export function parseReviewFields(body: unknown): ReviewFields {
  if (!isRecord(body)) {
    throw new ReviewError(
      400,
      "INVALID_BODY",
      "El cuerpo de la petición debe ser un objeto JSON."
    );
  }

  const { rating, text } = body;

  if (
    typeof rating !== "number" ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    throw new ReviewError(
      422,
      "INVALID_RATING",
      "La nota debe ser un entero entre 1 y 5."
    );
  }

  if (text !== undefined && typeof text !== "string") {
    throw new ReviewError(
      422,
      "INVALID_TEXT",
      "El comentario debe ser texto."
    );
  }

  const trimmed = (text ?? "").trim();

  if (trimmed.length > MAX_TEXT_LENGTH) {
    throw new ReviewError(
      422,
      "TEXT_TOO_LONG",
      `El comentario no puede superar ${MAX_TEXT_LENGTH} caracteres.`
    );
  }

  return { rating, text: trimmed };
}

export function createReview(
  reviews: StoredReview[],
  gameId: string,
  fields: ReviewFields,
  now: Date = new Date()
): StoredReview[] {
  if (reviews.some((review) => review.gameId === gameId)) {
    throw new ReviewError(
      409,
      "REVIEW_EXISTS",
      "Ya tienes una reseña de este juego."
    );
  }

  if (reviews.length >= MAX_REVIEWS) {
    throw new ReviewError(
      409,
      "LIMIT_REACHED",
      `Solo puedes tener ${MAX_REVIEWS} reseñas. Borra una para crear otra.`
    );
  }

  const iso = now.toISOString();

  return [
    {
      gameId,
      rating: fields.rating,
      text: fields.text.trim(),
      createdAt: iso,
      updatedAt: iso,
    },
    ...reviews,
  ];
}

export function updateReview(
  reviews: StoredReview[],
  gameId: string,
  fields: ReviewFields,
  now: Date = new Date()
): StoredReview[] {
  if (!reviews.some((review) => review.gameId === gameId)) {
    throw new ReviewError(
      404,
      "REVIEW_NOT_FOUND",
      "No existe una reseña tuya de este juego."
    );
  }

  return reviews.map((review) =>
    review.gameId === gameId
      ? {
          ...review,
          rating: fields.rating,
          text: fields.text.trim(),
          updatedAt: now.toISOString(),
        }
      : review
  );
}

export function deleteReview(
  reviews: StoredReview[],
  gameId: string
): StoredReview[] {
  if (!reviews.some((review) => review.gameId === gameId)) {
    throw new ReviewError(
      404,
      "REVIEW_NOT_FOUND",
      "No existe una reseña tuya de este juego."
    );
  }

  return reviews.filter((review) => review.gameId !== gameId);
}

/** Más recientes primero, para que la app las pinte en el mismo orden. */
export function sortReviews(reviews: StoredReview[]): StoredReview[] {
  return [...reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
