// Rate Limiting com express-rate-limit.
// - globalRateLimiter: vale para TODAS as rotas (ex.: 100 req / 15 min por IP)
// - loginRateLimiter / registerRateLimiter: mais restritivos (POST /auth/login e /auth/register)
import { NextFunction, Request, Response } from "express";
import rateLimit, { Options } from "express-rate-limit";

import { env } from "../config/env";
import { logger } from "../config/logger";
import { buildErrorBody } from "../utils/errorResponse";

// Cria o "handler" chamado quando o limite estoura: loga um warn e responde 429 em JSON.
function buildLimitHandler(limiterName: string) {
  return (req: Request, res: Response, _next: NextFunction, options: Options): void => {
    const windowMinutes = Math.ceil(options.windowMs / 60000);

    logger.warn("Limite de requisicoes excedido", {
      limiter: limiterName,
      ip: req.ip,
      method: req.method,
      path: req.originalUrl,
    });

    res
      .status(options.statusCode)
      .json(
        buildErrorBody(
          429,
          `Muitas requisicoes. Limite de ${String(options.limit)} requisicoes a cada ${windowMinutes} minuto(s). Tente novamente mais tarde.`,
          req
        )
      );
  };
}

export const globalRateLimiter = rateLimit({
  windowMs: env.rateLimit.windowMs, // janela de tempo (RATE_LIMIT_WINDOW_MS)
  limit: env.rateLimit.max, // máximo de requisições na janela (RATE_LIMIT_MAX)
  standardHeaders: "draft-7", // envia o cabeçalho RateLimit padrão
  legacyHeaders: false, // desativa os antigos X-RateLimit-*
  handler: buildLimitHandler("global"),
});

// Limite restritivo para autenticação (proteção contra força bruta).
// Uma função "fábrica" cria um limitador independente para cada rota,
// assim as tentativas de login e de cadastro têm contadores separados.
function createAuthRateLimiter(name: string) {
  return rateLimit({
    windowMs: env.rateLimit.authWindowMs, // AUTH_RATE_LIMIT_WINDOW_MS
    limit: env.rateLimit.authMax, // AUTH_RATE_LIMIT_MAX
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: buildLimitHandler(name),
  });
}

export const loginRateLimiter = createAuthRateLimiter("auth-login");
export const registerRateLimiter = createAuthRateLimiter("auth-register");
