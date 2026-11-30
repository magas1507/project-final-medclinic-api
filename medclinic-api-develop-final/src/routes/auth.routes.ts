import { Router } from "express";

import { AuthController } from "../controllers/AuthController";
import { UserController } from "../controllers/UserController";

const authRoutes = Router();
const authController = new AuthController();
const userController = new UserController();

authRoutes.post("/register", userController.register);

authRoutes.post("/login", authController.login);

export { authRoutes };