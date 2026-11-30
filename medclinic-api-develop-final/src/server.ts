import "reflect-metadata";
import cors from "cors";
import express from "express";

import { corsOptions } from "./config/cors";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { AppDataSource } from "./database/data-source";
import { errorMiddleware, notFoundMiddleware } from "./middlewares/errorMiddleware";
import { globalRateLimiter } from "./middlewares/rateLimiter";
import { requestLogger } from "./middlewares/requestLogger";
import { routes } from "./routes";

const app = express();

// 1) CORS com origens, métodos e cabeçalhos definidos no .env
app.use(cors(corsOptions));

// 2) Limite global por IP (ex.: 100 requisições a cada 15 minutos)
app.use(globalRateLimiter);

// 3) Log de cada requisição (método, rota, status, tempo)
app.use(requestLogger);

app.use(express.json());

app.use(routes);

app.use(notFoundMiddleware);

app.use(errorMiddleware);

AppDataSource.initialize()
  .then(() => {
    logger.info("Conexao com o PostgreSQL estabelecida com sucesso.");

    app.listen(env.port, () => {
      logger.info(`MedClinic API rodando em http://localhost:${env.port}`);
    });
  })
  .catch((error: unknown) => {
    logger.error("Falha ao iniciar a aplicacao", {
      error: error instanceof Error ? error.message : String(error),
    });
    process.exit(1);
  });
