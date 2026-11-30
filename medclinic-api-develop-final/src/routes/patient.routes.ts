import { Router } from "express";

import { PatientController } from "../controllers/PatientController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { allowAdminAndAttendant, allowAdminOnly } from "../middlewares/roleMiddleware";

const patientRoutes = Router();
const controller = new PatientController();

patientRoutes.use(authMiddleware);

patientRoutes.get("/", allowAdminAndAttendant, controller.list);
patientRoutes.post("/", allowAdminAndAttendant, controller.create);

patientRoutes.get("/:id", allowAdminAndAttendant, controller.getById);
patientRoutes.put("/:id", allowAdminAndAttendant, controller.update);
patientRoutes.delete("/:id", allowAdminOnly, controller.remove);

export { patientRoutes };