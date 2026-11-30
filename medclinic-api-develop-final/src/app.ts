import cors from "cors";
import express from "express";
import swaggerUi from "swagger-ui-express";

import { corsOptions } from "./config/cors";
import { swaggerSpec } from "./config/swagger";
import { errorMiddleware, notFoundMiddleware } from "./middlewares/errorMiddleware";
import { globalRateLimiter } from "./middlewares/rateLimiter";
import { requestLogger } from "./middlewares/requestLogger";
import { routes } from "./routes";

export const app = express();

app.disable("x-powered-by");

app.use(cors(corsOptions));

app.use(globalRateLimiter);

app.use(requestLogger);

app.use(express.json());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  swaggerOptions: { persistAuthorization: true }, // mantém o token após recarregar
}));

app.get("/api-docs.json", (_req, res) => {
  res.json(swaggerSpec);
});


app.use(routes);
app.use(notFoundMiddleware);
app.use(errorMiddleware);