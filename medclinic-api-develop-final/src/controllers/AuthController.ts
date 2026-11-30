import { Request, Response } from "express";

import { AuthService } from "../services/AuthService";
import { asBody } from "../utils/validation";

export class AuthController {
  private authService = new AuthService();

  login = async (req: Request, res: Response): Promise<void> => {
    const result = await this.authService.login(asBody(req.body));
    res.status(200).json(result);
  };
}