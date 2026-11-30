// Configuração explícita do CORS.
// Somente as origens listadas em CORS_ORIGINS (.env) podem chamar a API pelo navegador.
import { CorsOptions } from "cors";

import { AppError } from "../utils/AppError";
import { env } from "./env";
import { logger } from "./logger";

export const corsOptions: CorsOptions = {
  // A função decide, requisição por requisição, se a origem é permitida.
  origin(origin, callback) {
    // Requisições sem cabeçalho Origin (Postman, Insomnia, curl, servidor-servidor)
    // não são requisições de navegador entre sites: liberamos.
    if (!origin) {
      callback(null, true);
      return;
    }

    if (env.cors.origins.includes(origin)) {
      callback(null, true);
      return;
    }

    // Origem não autorizada: bloqueia com 403 em JSON (via errorMiddleware).
    logger.warn("Requisicao bloqueada pelo CORS", { origin });
    callback(new AppError(`Origem nao permitida pelo CORS: ${origin}`, 403));
  },
  methods: env.cors.methods,
  allowedHeaders: env.cors.allowedHeaders,
  // Cabeçalhos do rate limit que o front-end pode ler.
  exposedHeaders: ["RateLimit", "RateLimit-Policy", "Retry-After"],
};
