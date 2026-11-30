import "reflect-metadata";

import { app } from "./app";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { AppDataSource } from "./database/data-source";

AppDataSource.initialize()
  .then(() => {
    logger.info("Conexao com o PostgreSQL estabelecida (migrations aplicadas).");

    app.listen(env.port, () => {
      logger.info(`MedClinic API rodando em http://localhost:${env.port}`);
      logger.info(`Documentacao Swagger em http://localhost:${env.port}/api-docs`);
    });
  })
  .catch((error: unknown) => {
    logger.error("Falha ao iniciar a aplicacao", {
      error: error instanceof Error ? error.message : String(error),
    });
    process.exit(1);
  });