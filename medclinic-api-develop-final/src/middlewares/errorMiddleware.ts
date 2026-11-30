import { NextFunction, Request, Response } from "express";

import { logger } from "../config/logger";
import { AppError } from "../utils/AppError";
import { buildErrorBody } from "../utils/errorResponse";

interface DatabaseError {
  code?: string;
  detail?: string;
}

interface BodyParserError {
  type?: string;
  status?: number;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function errorMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {

  if (err instanceof AppError) {
    const logLevel = err.statusCode >= 500 ? "error" : "warn";
    logger.log(logLevel, `${err.statusCode} ${err.message}`, {
      method: req.method,
      path: req.originalUrl,
    });

    res.status(err.statusCode).json(buildErrorBody(err.statusCode, err.message, req, err.details));
    return;
  }


  const bodyError = err as BodyParserError;
  if (isObject(err) && bodyError.type === "entity.parse.failed") {
    logger.warn("JSON invalido no corpo da requisicao", { path: req.originalUrl });
    res.status(400).json(buildErrorBody(400, "JSON invalido no corpo da requisicao.", req));
    return;
  }


  const dbError = err as DatabaseError;
  if (isObject(err) && typeof dbError.code === "string") {
    if (dbError.code === "23505") {
      logger.warn("Violacao de unicidade no banco", { path: req.originalUrl });
      res.status(409).json(buildErrorBody(409, "Registro duplicado.", req));
      return;
    }
    if (dbError.code === "23503") {
      logger.warn("Violacao de chave estrangeira", { path: req.originalUrl });
      res
        .status(409)
        .json(buildErrorBody(409, "Operacao viola um relacionamento existente.", req));
      return;
    }
    if (dbError.code === "22P02") {

      res.status(400).json(buildErrorBody(400, "Identificador ou valor em formato invalido.", req));
      return;
    }
  }

  logger.error("Erro inesperado", {
    method: req.method,
    path: req.originalUrl,
    error: err instanceof Error ? err.message : String(err),
    stack: err instanceof Error ? err.stack : undefined,
  });

  res.status(500).json(buildErrorBody(500, "Erro interno no servidor.", req));
}

export function notFoundMiddleware(req: Request, res: Response): void {
  res
    .status(404)
    .json(buildErrorBody(404, `Rota nao encontrada: ${req.method} ${req.originalUrl}`, req));
}