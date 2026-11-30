import { Router } from "express";
import { SpecialtyController } from "../controllers/SpecialtyController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { allowAdminAndAttendant, allowAdminOnly } from "../middlewares/roleMiddleware";

const specialtyRoutes = Router();
const controller = new SpecialtyController();

specialtyRoutes.use(authMiddleware);

/**
 * @openapi
 * /specialties:
 *   get:
 *     tags: [Specialties]
 *     summary: Lista especialidades (filtro por nome e paginacao)
 *     description: "Perfis: Administrador e Atendente."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { name: name, in: query, schema: { type: string }, description: "Parte do nome (nao diferencia maiusculas)" }
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/Limit'
 *     responses:
 *       200:
 *         description: Lista paginada
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/SpecialtyPage' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 *   post:
 *     tags: [Specialties]
 *     summary: Cadastra uma especialidade (nome unico)
 *     description: "Perfil: Administrador."
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/SpecialtyInput' }
 *     responses:
 *       201:
 *         description: Especialidade criada
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Specialty' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 */
specialtyRoutes.get("/", allowAdminAndAttendant, controller.list);
specialtyRoutes.post("/", allowAdminOnly, controller.create);

/**
 * @openapi
 * /specialties/{id}:
 *   get:
 *     tags: [Specialties]
 *     summary: Consulta uma especialidade pelo id
 *     description: "Perfis: Administrador e Atendente."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     responses:
 *       200:
 *         description: Especialidade encontrada
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Specialty' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 *   put:
 *     tags: [Specialties]
 *     summary: Atualiza uma especialidade
 *     description: "Perfil: Administrador."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/SpecialtyInput' }
 *     responses:
 *       200:
 *         description: Especialidade atualizada
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Specialty' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 *   delete:
 *     tags: [Specialties]
 *     summary: Remove uma especialidade (bloqueado se houver medicos vinculados)
 *     description: "Perfil: Administrador. Retorna 409 se existirem medicos vinculados."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     responses:
 *       204: { description: Removida com sucesso }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 */
specialtyRoutes.get("/:id", allowAdminAndAttendant, controller.getById);
specialtyRoutes.put("/:id", allowAdminOnly, controller.update);
specialtyRoutes.delete("/:id", allowAdminOnly, controller.remove);

export { specialtyRoutes };