import { Router } from "express";

import { adminRoutes } from "./admin.routes";
import { appointmentRoutes } from "./appointment.routes";
import { authRoutes } from "./auth.routes";
import { doctorRoutes } from "./doctor.routes";
import { patientRoutes } from "./patient.routes";
import { specialtyRoutes } from "./specialty.routes";
import { userRoutes } from "./user.routes";


const routes = Router();

routes.use("/auth", authRoutes);
routes.use("/users", userRoutes);
routes.use("/admin", adminRoutes);
routes.use("/specialties", specialtyRoutes);
routes.use("/doctors", doctorRoutes);
routes.use("/patients", patientRoutes);
routes.use("/appointments", appointmentRoutes);

export { routes };