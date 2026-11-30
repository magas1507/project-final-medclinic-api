import "dotenv/config";


function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Variavel de ambiente obrigatoria nao definida: ${name}`);
  }
  return value;
}


function numberOr(name: string, fallback: number): number {
  const parsed = Number(process.env[name]);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function listOr(name: string, fallback: string[]): string[] {
  const raw = process.env[name];
  if (!raw) return fallback;
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  port: numberOr("PORT", 3000),

  db: {
    host: process.env.DB_HOST ?? "localhost",
    port: numberOr("DB_PORT", 5432),
    username: process.env.DB_USERNAME ?? "postgres",
    password: process.env.DB_PASSWORD ?? "postgres",
    database: process.env.DB_DATABASE ?? "medclinic_db",
  },

  jwt: {
    secret: required("JWT_SECRET"),
    expiresIn: process.env.JWT_EXPIRES_IN ?? "1h",
  },

  logLevel: process.env.LOG_LEVEL ?? "http",

  cors: {
    origins: listOr("CORS_ORIGINS", ["http://localhost:3000"]),
    methods: listOr("CORS_METHODS", ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]),
    allowedHeaders: listOr("CORS_ALLOWED_HEADERS", ["Content-Type", "Authorization"]),
  },

  rateLimit: {
    windowMs: numberOr("RATE_LIMIT_WINDOW_MS", 15 * 60 * 1000),
    max: numberOr("RATE_LIMIT_MAX", 100),
    authWindowMs: numberOr("AUTH_RATE_LIMIT_WINDOW_MS", 15 * 60 * 1000),
    authMax: numberOr("AUTH_RATE_LIMIT_MAX", 5),
  },

  pagination: {
    defaultLimit: numberOr("PAGINATION_DEFAULT_LIMIT", 10),
    maxLimit: numberOr("PAGINATION_MAX_LIMIT", 50),
  },
};
