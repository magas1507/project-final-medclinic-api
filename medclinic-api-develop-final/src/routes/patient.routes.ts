import { Router } from "express";

import { PatientController } from "../controllers/PatientController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { allowAdminAndAttendant, allowAdminOnly } from "../middlewares/roleMiddleware";

const patientRoutes = Router();
const controller = new PatientController();

patientRoutes.use(authMiddleware);

/**
 * @openapi
 * /patients:
 *   get:
 *     tags: [Patients]
 *     summary: Lista pacientes (filtros por nome e CPF, com paginacao)
 *     description: "Perfis: Administrador e Atendente."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { name: name, in: query, schema: { type: string }, description: "Parte do nome (nao diferencia maiusculas)" }
 *       - { name: cpf, in: query, schema: { type: string }, description: "CPF exato (com ou sem mascara)" }
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/Limit'
 *     responses:
 *       200:
 *         description: Lista paginada
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PatientPage' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 *   post:
 *     tags: [Patients]
 *     summary: Cadastra um paciente (CPF unico e validado)
 *     description: "Perfis: Administrador e Atendente."
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PatientInput' }
 *     responses:
 *       201:
 *         description: Paciente criado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Patient' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 */
patientRoutes.get("/", allowAdminAndAttendant, controller.list);
patientRoutes.post("/", allowAdminAndAttendant, controller.create);

/**
 * @openapi
 * /patients/{id}:
 *   get:
 *     tags: [Patients]
 *     summary: Consulta um paciente pelo id
 *     description: "Perfis: Administrador e Atendente."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     responses:
 *       200:
 *         description: Paciente encontrado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Patient' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 *   put:
 *     tags: [Patients]
 *     summary: Atualiza um paciente
 *     description: "Perfis: Administrador e Atendente."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PatientInput' }
 *     responses:
 *       200:
 *         description: Paciente atualizado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Patient' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 *   delete:
 *     tags: [Patients]
 *     summary: Remove um paciente (bloqueado se houver consultas)
 *     description: "Perfil: Administrador. Retorna 409 se o paciente possuir consultas."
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
patientRoutes.get("/:id", allowAdminAndAttendant, controller.getById);
patientRoutes.put("/:id", allowAdminAndAttendant, controller.update);
patientRoutes.delete("/:id", allowAdminOnly, controller.remove);

export { patientRoutes };