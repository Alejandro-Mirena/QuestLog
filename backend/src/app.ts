import cors from "cors";
import express from "express";
import type { ErrorRequestHandler } from "express";

import { isKnownGame } from "./games";
import { parseReviewFields, ReviewError } from "./reviews";
import type { ReviewStore } from "./store";

export function createApp(store: ReviewStore) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.get("/api/reviews", (_req, res) => {
    res.json(store.list());
  });

  app.post("/api/reviews", (req, res, next) => {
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

  app.put("/api/reviews/:gameId", (req, res, next) => {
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

  app.delete("/api/reviews/:gameId", (req, res, next) => {
    try {
      store.remove(req.params.gameId);
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
    if (error instanceof ReviewError) {
      res.status(error.status).json({
        code: error.code,
        message: error.message,
      });
      return;
    }

    if (error instanceof SyntaxError) {
      res.status(400).json({
        code: "INVALID_JSON",
        message: "El cuerpo de la petición no es JSON válido.",
      });
      return;
    }

    console.error(error);
    res.status(500).json({
      code: "INTERNAL_ERROR",
      message: "Ocurrió un error inesperado.",
    });
  };

  app.use(errorHandler);

  return app;
}
