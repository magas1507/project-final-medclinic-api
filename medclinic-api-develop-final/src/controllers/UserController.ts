import { Request, Response } from "express";

import { UserService } from "../services/UserService";
import { AppError } from "../utils/AppError";
import { asBody } from "../utils/validation";

export class UserController {
  private userService = new UserService();

  register = async (req: Request, res: Response): Promise<void> => {
    const createdUser = await this.userService.register(asBody(req.body));
    res.status(201).json(createdUser);
  };

  me = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Usuario nao autenticado.", 401);
    }
    const currentUser = await this.userService.getById(req.user.sub);
    res.status(200).json(currentUser);
  };
}