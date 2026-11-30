import { Router } from "express";

import { AuthController } from "../controllers/AuthController";
import { UserController } from "../controllers/UserController";
import { loginRateLimiter, registerRateLimiter } from "../middlewares/rateLimiter";

const authRoutes = Router();
const authController = new AuthController();
const userController = new UserController();

// registerRateLimiter: no máximo AUTH_RATE_LIMIT_MAX tentativas por janela (força bruta).
authRoutes.post("/register", registerRateLimiter, userController.register);

authRoutes.post("/login", loginRateLimiter, authController.login);

export { authRoutes };
