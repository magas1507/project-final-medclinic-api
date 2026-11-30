import { NextFunction, Request, Response } from "express";

import { logger } from "../config/logger";
import { UserRole } from "../entities/User";
import { AppError } from "../utils/AppError";

export function roleMiddleware(...allowedRoles: UserRole[]) {
  return function checkRole(req: Request, _res: Response, next: NextFunction): void {
    if (!req.user) {
      next(new AppError("Usuario nao autenticado.", 401));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      logger.warn("Acesso negado: perfil sem permissao", {
        userId: req.user.sub,
        role: req.user.role,
        method: req.method,
        path: req.originalUrl,
      });
      next(new AppError("Voce nao tem permissao para acessar este recurso.", 403));
      return;
    }

    next();
  };
}

export const allowAdminOnly = roleMiddleware(UserRole.ADMIN);
export const allowAdminAndAttendant = roleMiddleware(UserRole.ADMIN, UserRole.ATTENDANT)