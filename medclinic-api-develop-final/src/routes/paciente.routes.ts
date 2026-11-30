import { Router } from "express";

import { PacienteController } from "../controllers/PacienteController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { allowAdminAndAttendant, allowAdminOnly } from "../middlewares/roleMiddleware";

const pacienteRoutes = Router();
const controller = new PacienteController();

// Todas as rotas deste arquivo exigem token JWT (401 se não tiver).
pacienteRoutes.use(authMiddleware);

pacienteRoutes.get("/", allowAdminAndAttendant, controller.list);
pacienteRoutes.post("/", allowAdminAndAttendant, controller.create);

pacienteRoutes.get("/:id", allowAdminAndAttendant, controller.getById);
pacienteRoutes.put("/:id", allowAdminAndAttendant, controller.update);
pacienteRoutes.delete("/:id", allowAdminOnly, controller.remove);

export { pacienteRoutes };
