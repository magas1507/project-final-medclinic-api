import { Request, Response, Router } from "express";

import { UserRole } from "../entities/User";
import { authMiddleware } from "../middlewares/authMiddleware";
import { roleMiddleware } from "../middlewares/roleMiddleware";

const adminRoutes = Router();

/**
 * @openapi
 * /admin/ping:
 *   get:
 *     tags: [Admin]
 *     summary: Testa se o usuario possui perfil Administrador (mantido da Etapa 1)
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Acesso de administrador confirmado
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string }
 *                 requestedBy: { type: string, format: uuid }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 */
adminRoutes.get(
  "/ping",
  authMiddleware,
  roleMiddleware(UserRole.ADMIN),
  (req: Request, res: Response): void => {
    res.status(200).json({
      message: "pong - acesso de administrador confirmado.",
      requestedBy: req.user?.sub,
    });
  }
);

export { adminRoutes };