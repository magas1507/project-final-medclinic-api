import { Router } from "express";

import { adminRoutes } from "./admin.routes";
import { authRoutes } from "./auth.routes";
import { doctorRoutes } from "./doctor.routes";
import { specialtyRoutes } from "./specialty.routes";
import { userRoutes } from "./user.routes";


const routes = Router();

routes.use("/auth", authRoutes);
routes.use("/users", userRoutes);
routes.use("/admin", adminRoutes);
routes.use("/specialties", specialtyRoutes);
routes.use("/doctors", doctorRoutes);

export { routes };