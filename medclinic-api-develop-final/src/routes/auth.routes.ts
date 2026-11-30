import { Router } from "express";

import { AuthController } from "../controllers/AuthController";
import { UserController } from "../controllers/UserController";
import { loginRateLimiter, registerRateLimiter } from "../middlewares/rateLimiter";

const authRoutes = Router();
const authController = new AuthController();
const userController = new UserController();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Cadastra um novo usuario (perfil Atendente)
 *     description: Rota publica. O perfil criado e sempre "attendant". O Administrador inicial e criado pelo seed. Limite restritivo de tentativas (rate limit).
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/RegisterDTO' }
 *     responses:
 *       201:
 *         description: Usuario criado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/User' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 */
// registerRateLimiter: no máximo AUTH_RATE_LIMIT_MAX tentativas por janela (força bruta).
authRoutes.post("/register", registerRateLimiter, userController.register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Autentica o usuario e retorna o token JWT
 *     description: Rota publica com limite restritivo de tentativas. Use o token retornado no botao Authorize.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/LoginDTO' }
 *     responses:
 *       200:
 *         description: Login realizado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LoginResponse' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 */
authRoutes.post("/login", loginRateLimiter, authController.login);

export { authRoutes };