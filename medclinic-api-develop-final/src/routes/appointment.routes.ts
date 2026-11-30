import { Router } from "express";

import { AppointmentController } from "../controllers/AppointmentController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { allowAdminAndAttendant } from "../middlewares/roleMiddleware";

const appointmentRoutes = Router();
const controller = new AppointmentController();

appointmentRoutes.use(authMiddleware, allowAdminAndAttendant);

appointmentRoutes.get("/", controller.list);
appointmentRoutes.post("/", controller.schedule);

appointmentRoutes.get("/:id", controller.getById);

appointmentRoutes.patch("/:id/attendance", controller.attendance);

appointmentRoutes.patch("/:id/cancellation", controller.cancellation);

export { appointmentRoutes };