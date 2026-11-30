import { Router } from "express";

import { DoctorController } from "../controllers/DoctorController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { allowAdminAndAttendant, allowAdminOnly } from "../middlewares/roleMiddleware";

const doctorRoutes = Router();
const controller = new DoctorController();


doctorRoutes.use(authMiddleware);

/**
 * @openapi
 * /doctors:
 *   get:
 *     tags: [Doctors]
 *     summary: Lista medicos (filtros por nome e especialidade, com paginacao)
 *     description: "Perfis: Administrador e Atendente."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { name: name, in: query, schema: { type: string }, description: "Parte do nome (nao diferencia maiusculas)" }
 *       - { name: specialtyId, in: query, schema: { type: string, format: uuid }, description: "Filtra pela especialidade" }
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/Limit'
 *     responses:
 *       200:
 *         description: Lista paginada
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/DoctorPage' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 *   post:
 *     tags: [Doctors]
 *     summary: Cadastra um medico (CRM unico, especialidade existente)
 *     description: "Perfil: Administrador."
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/DoctorInput' }
 *     responses:
 *       201:
 *         description: Medico criado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Doctor' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 */
doctorRoutes.get("/", allowAdminAndAttendant, controller.list);
doctorRoutes.post("/", allowAdminOnly, controller.create);

/**
 * @openapi
 * /doctors/{id}:
 *   get:
 *     tags: [Doctors]
 *     summary: Consulta um medico pelo id (com a especialidade)
 *     description: "Perfis: Administrador e Atendente."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     responses:
 *       200:
 *         description: Medico encontrado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Doctor' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 *   put:
 *     tags: [Doctors]
 *     summary: Atualiza um medico
 *     description: "Perfil: Administrador."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/DoctorInput' }
 *     responses:
 *       200:
 *         description: Medico atualizado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Doctor' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 *   delete:
 *     tags: [Doctors]
 *     summary: Remove um medico (bloqueado se houver consultas)
 *     description: "Perfil: Administrador. Retorna 409 se o medico possuir consultas."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     responses:
 *       204: { description: Removido com sucesso }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 */
doctorRoutes.get("/:id", allowAdminAndAttendant, controller.getById);
doctorRoutes.put("/:id", allowAdminOnly, controller.update);
doctorRoutes.delete("/:id", allowAdminOnly, controller.remove);

export { doctorRoutes };