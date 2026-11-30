import { Router } from "express";

import { DoctorController } from "../controllers/DoctorController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { allowAdminAndAttendant, allowAdminOnly } from "../middlewares/roleMiddleware";

const doctorRoutes = Router();
const controller = new DoctorController();

doctorRoutes.use(authMiddleware);

doctorRoutes.get("/", allowAdminAndAttendant, controller.list);
doctorRoutes.post("/", allowAdminOnly, controller.create);

doctorRoutes.get("/:id", allowAdminAndAttendant, controller.getById);
doctorRoutes.put("/:id", allowAdminOnly, controller.update);
doctorRoutes.delete("/:id", allowAdminOnly, controller.remove);

export { doctorRoutes };