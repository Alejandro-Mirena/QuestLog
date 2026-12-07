import cors from "cors";
import express from "express";
import type { ErrorRequestHandler } from "express";

import { createReviewsRouter } from "./reviews/routes";
import { ReviewError } from "./reviews/service";
import type { ReviewStore } from "./reviews/store";

/**
 * Crea la app Express.
 * Aquí solo se configura el servidor y se montan los módulos por feature.
 */
export function createApp(store: ReviewStore) {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.use("/api/reviews", createReviewsRouter(store));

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
