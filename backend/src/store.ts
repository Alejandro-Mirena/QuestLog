import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import {
  createReview,
  deleteReview,
  sortReviews,
  updateReview,
} from "./reviews";
import type { ReviewFields, StoredReview } from "./reviews";

/**
 * Guarda las reseñas en un archivo JSON.
 *
 * Para esta demo alcanza: hay un solo usuario y pocas reseñas. Cuando el
 * proyecto crezca, esta clase se reemplaza por una base de datos real sin
 * tocar la app (la app solo habla con la API).
 */
export class ReviewStore {
  private reviews: StoredReview[];

  constructor(
    private readonly filePath: string,
    seed: StoredReview[] = []
  ) {
    this.reviews = this.load(seed);
  }

  list(): StoredReview[] {
    return sortReviews(this.reviews);
  }

  create(gameId: string, fields: ReviewFields, now?: Date): StoredReview {
    this.reviews = createReview(this.reviews, gameId, fields, now);
    this.persist();

    const created = this.reviews.find((review) => review.gameId === gameId);

    if (!created) {
      throw new Error("La reseña se creó pero no se pudo leer.");
    }

    return created;
  }

  update(gameId: string, fields: ReviewFields, now?: Date): StoredReview {
    this.reviews = updateReview(this.reviews, gameId, fields, now);
    this.persist();

    const updated = this.reviews.find((review) => review.gameId === gameId);

    if (!updated) {
      throw new Error("La reseña se actualizó pero no se pudo leer.");
    }

    return updated;
  }

  remove(gameId: string): void {
    this.reviews = deleteReview(this.reviews, gameId);
    this.persist();
  }

  private load(seed: StoredReview[]): StoredReview[] {
    if (!existsSync(this.filePath)) {
      const initial = [...seed];
      this.save(initial);
      return initial;
    }

    try {
      const parsed: unknown = JSON.parse(readFileSync(this.filePath, "utf8"));

      if (!Array.isArray(parsed)) {
        throw new Error("El archivo de reseñas no contiene una lista.");
      }

      return parsed as StoredReview[];
    } catch (error) {
      console.error(
        `No se pudo leer ${this.filePath}. Se usarán los datos iniciales.`,
        error
      );
      return [...seed];
    }
  }

  private persist(): void {
    this.save(this.reviews);
  }

  private save(reviews: StoredReview[]): void {
    mkdirSync(dirname(this.filePath), { recursive: true });
    writeFileSync(this.filePath, JSON.stringify(reviews, null, 2), "utf8");
  }
}
