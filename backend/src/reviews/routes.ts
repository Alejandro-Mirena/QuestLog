import { Router } from "express";

import { isKnownGame } from "../games";
import { parseReviewFields, ReviewError } from "./service";
import type { ReviewStore } from "./store";

/**
 * Rutas HTTP de /api/reviews.
 * El router solo traduce HTTP a llamadas al store; las reglas viven en service.ts.
 */
export function createReviewsRouter(store: ReviewStore): Router {
  const router = Router();

  router.get("/", (_req, res) => {
    res.json(store.list());
  });

  router.post("/", (req, res, next) => {
    try {
      const body = req.body as { gameId?: unknown } | undefined;
      const gameId = body?.gameId;

      if (!isKnownGame(gameId)) {
        throw new ReviewError(
          422,
          "UNKNOWN_GAME",
          "El juego no existe en el catálogo."
        );
      }

      const fields = parseReviewFields(body);
      res.status(201).json(store.create(gameId, fields));
    } catch (error) {
      next(error);
    }
  });

  router.put("/:gameId", (req, res, next) => {
    try {
      const { gameId } = req.params;

      if (!isKnownGame(gameId)) {
        throw new ReviewError(
          422,
          "UNKNOWN_GAME",
          "El juego no existe en el catálogo."
        );
      }

      const fields = parseReviewFields(req.body);
      res.json(store.update(gameId, fields));
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:gameId", (req, res, next) => {
    try {
      store.remove(req.params.gameId);
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
