import { Router } from "express";

import { AppointmentController } from "../controllers/AppointmentController";
import { authMiddleware } from "../middlewares/authMiddleware";
import { allowAdminAndAttendant } from "../middlewares/roleMiddleware";

const appointmentRoutes = Router();
const controller = new AppointmentController();

appointmentRoutes.use(authMiddleware, allowAdminAndAttendant);

/**
 * @openapi
 * /appointments:
 *   get:
 *     tags: [Appointments]
 *     summary: Lista consultas (filtros por datas, status, medico e paciente, com paginacao)
 *     description: "Perfis: Administrador e Atendente."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { name: status, in: query, schema: { $ref: '#/components/schemas/AppointmentStatus' } }
 *       - { name: doctorId, in: query, schema: { type: string, format: uuid } }
 *       - { name: patientId, in: query, schema: { type: string, format: uuid } }
 *       - { name: startDate, in: query, schema: { type: string, format: date }, example: "2026-12-01", description: "Inicio do intervalo (inclusive)" }
 *       - { name: endDate, in: query, schema: { type: string, format: date }, example: "2026-12-31", description: "Fim do intervalo (inclusive, ate 23:59)" }
 *       - $ref: '#/components/parameters/Page'
 *       - $ref: '#/components/parameters/Limit'
 *     responses:
 *       200:
 *         description: Lista paginada
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/AppointmentPage' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 *   post:
 *     tags: [Appointments]
 *     summary: Agenda uma consulta
 *     description: "Perfis: Administrador e Atendente. Valida existencia do medico e do paciente, data/hora futura e disponibilidade do medico (409 se ja houver consulta agendada no mesmo horario)."
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ScheduleAppointmentInput' }
 *     responses:
 *       201:
 *         description: Consulta agendada
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Appointment' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 */
appointmentRoutes.get("/", controller.list);
appointmentRoutes.post("/", controller.schedule);

/**
 * @openapi
 * /appointments/{id}:
 *   get:
 *     tags: [Appointments]
 *     summary: Consulta uma consulta pelo id (com medico e paciente)
 *     description: "Perfis: Administrador e Atendente."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     responses:
 *       200:
 *         description: Consulta encontrada
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Appointment' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 */
appointmentRoutes.get("/:id", controller.getById);

/**
 * @openapi
 * /appointments/{id}/attendance:
 *   patch:
 *     tags: [Appointments]
 *     summary: Registra a realizacao da consulta (agendada -> realizada)
 *     description: "Perfis: Administrador e Atendente. Consultas ja realizadas ou canceladas retornam 409."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/AttendanceInput' }
 *     responses:
 *       200:
 *         description: Atendimento registrado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Appointment' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 */
appointmentRoutes.patch("/:id/attendance", controller.attendance);

/**
 * @openapi
 * /appointments/{id}/cancellation:
 *   patch:
 *     tags: [Appointments]
 *     summary: Cancela a consulta (agendada -> cancelada)
 *     description: "Perfis: Administrador e Atendente. Consultas ja realizadas ou canceladas retornam 409."
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - $ref: '#/components/parameters/IdPath'
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/CancellationInput' }
 *     responses:
 *       200:
 *         description: Consulta cancelada
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Appointment' }
 *       400: { $ref: '#/components/responses/BadRequest' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       403: { $ref: '#/components/responses/Forbidden' }
 *       404: { $ref: '#/components/responses/NotFound' }
 *       409: { $ref: '#/components/responses/Conflict' }
 *       429: { $ref: '#/components/responses/TooManyRequests' }
 *       500: { $ref: '#/components/responses/InternalError' }
 */
appointmentRoutes.patch("/:id/cancellation", controller.cancellation);

export { appointmentRoutes };