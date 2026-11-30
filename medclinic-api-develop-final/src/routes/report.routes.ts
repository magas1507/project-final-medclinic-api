import { Router } from "express";

import { ReportController } from "../controllers/ReportController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { allowAdminOnly } from "../middlewares/roleMiddleware";

const reportRoutes = Router();
const controller = new ReportController();

reportRoutes.use(authMiddleware, allowAdminOnly);

reportRoutes.get("/appointments-by-status", controller.appointmentsByStatus);

reportRoutes.get("/appointments-by-doctor", controller.appointmentsByDoctor);

reportRoutes.get("/doctors-by-specialty", controller.doctorsBySpecialty);

reportRoutes.get("/patients-with-scheduled-appointments", controller.patientsWithScheduledAppointments);

export { reportRoutes };