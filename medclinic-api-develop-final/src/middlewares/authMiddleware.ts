import { NextFunction, Request, Response } from "express";

import { logger } from "../config/logger";
import { AppError } from "../utils/AppError";
import { verifyToken } from "../utils/jwt";

export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    logger.warn("Acesso negado: token nao informado", { path: req.originalUrl, ip: req.ip });
    next(new AppError("Token de autenticacao nao informado.", 401));
    return;
  }

  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    logger.warn("Acesso negado: formato de token invalido", { path: req.originalUrl, ip: req.ip });
    next(new AppError("Formato de token invalido. Use: Bearer <token>.", 401));
    return;
  }

  try {

    req.user = verifyToken(token);
    next();

  } catch {

    logger.warn("Acesso negado: token invalido ou expirado", { path: req.originalUrl, ip: req.ip });
    next(new AppError("Token invalido ou expirado.", 401));
  }
}