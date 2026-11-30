import { Router } from "express";

import { SpecialtyController } from "../controllers/SpecialtyController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { allowAdminAndAttendant, allowAdminOnly } from "../middlewares/roleMiddleware";

const specialtyRoutes = Router();
const controller = new SpecialtyController();

specialtyRoutes.use(authMiddleware);

specialtyRoutes.get("/", allowAdminAndAttendant, controller.list);
specialtyRoutes.post("/", allowAdminOnly, controller.create);

specialtyRoutes.get("/:id", allowAdminAndAttendant, controller.getById);
specialtyRoutes.put("/:id", allowAdminOnly, controller.update);
specialtyRoutes.delete("/:id", allowAdminOnly, controller.remove);

export { specialtyRoutes };