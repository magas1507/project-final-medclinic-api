import { logger } from "../config/logger";
import { ScheduleAppointmentDTO, AppointmentFiltersDTO } from "../dtos/AppointmentDTO";
import { Appointment, AppointmentStatus } from "../entities/Appointment";
import { AppointmentRepository } from "../repositories/AppointmentRepository";
import { DoctorRepository } from "../repositories/DoctorRepository";
import { PatientRepository } from "../repositories/PatientRepository";
import { AppError } from "../utils/AppError";
import { buildPaginatedResult, PaginatedResult, PaginationParams } from "../utils/pagination";
import {
  assertUuid,
  isNonEmptyString,
  isUuid,
  isValidDateOnly,
  optionalString,
  parseDateTime,
  queryString,
  RequestBody,
  throwIfErrors,
} from "../utils/validation";

const VALID_STATUSES: string[] = Object.values(AppointmentStatus);

export class AppointmentService {
  private repository: AppointmentRepository;
  private doctorRepository: DoctorRepository;
  private patientRepository: PatientRepository;

  constructor() {
    this.repository = new AppointmentRepository();
    this.doctorRepository = new DoctorRepository();
    this.patientRepository = new PatientRepository();
  }

  async list(
    query: Record<string, unknown>,
    pagination: PaginationParams
  ): Promise<PaginatedResult<Appointment>> {
    const filters = this.parseFilters(query);
    const [data, total] = await this.repository.findPaginated(filters, pagination);
    return buildPaginatedResult(data, total, pagination);
  }

  async getById(id: string): Promise<Appointment> {
    assertUuid(id);
    const appointment = await this.repository.findById(id);
    if (!appointment) {
      throw new AppError("Consulta nao encontrada.", 404);
    }
    return appointment;
  }

  async schedule(body: RequestBody, userId: string): Promise<Appointment> {
    const data = this.validateSchedule(body);
    const dateTime = new Date(data.dateTime);


    if (dateTime.getTime() <= Date.now()) {
      throw new AppError("A data/hora da consulta deve ser futura.", 400);
    }

    if (!(await this.doctorRepository.findById(data.doctorId))) {
      throw new AppError("Medico informado nao existe.", 404);
    }
    if (!(await this.patientRepository.findById(data.patientId))) {
      throw new AppError("Paciente informado nao existe.", 404);
    }

    if (await this.repository.doctorHasAppointmentAt(data.doctorId, dateTime)) {
      throw new AppError("O medico ja possui uma consulta agendada neste horario.", 409);
    }
    if (await this.repository.patientHasAppointmentAt(data.patientId, dateTime)) {
      throw new AppError("O paciente ja possui uma consulta agendada neste horario.", 409);
    }

    const appointment = this.repository.create({
      doctorId: data.doctorId,
      patientId: data.patientId,
      dateTime,
      status: AppointmentStatus.SCHEDULED,
      notes: data.notes ?? null,
    });

    try {
      await this.repository.save(appointment);
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new AppError("O medico ja possui uma consulta agendada neste horario.", 409);
      }
      throw error;
    }

    logger.info("Consulta agendada", {
      appointmentId: appointment.id,
      doctorId: data.doctorId,
      patientId: data.patientId,
      dateTime: dateTime.toISOString(),
      userId,
    });

    return this.getById(appointment.id);
  }


  async registerAttendance(id: string, body: RequestBody, userId: string): Promise<Appointment> {
    if (!isNonEmptyString(body.notes, 3)) {
      throw new AppError("Dados invalidos.", 400, [
        "'notes' (observacoes/diagnostico) e obrigatorio, com ao menos 3 caracteres.",
      ]);
    }

    const appointment = await this.getById(id);
    this.ensureScheduled(appointment);

    appointment.status = AppointmentStatus.COMPLETED;
    appointment.notes = body.notes.trim();
    await this.repository.save(appointment);

    logger.info("Atendimento registrado", { appointmentId: id, userId });
    return appointment;
  }


  async cancel(id: string, body: RequestBody, userId: string): Promise<Appointment> {
    if (body.reason !== undefined && typeof body.reason !== "string") {
      throw new AppError("Dados invalidos.", 400, ["'reason' deve ser um texto."]);
    }

    const appointment = await this.getById(id);
    this.ensureScheduled(appointment);

    appointment.status = AppointmentStatus.CANCELED;
    const reason = optionalString(body.reason);
    if (reason) {
      appointment.notes = `Cancelada: ${reason}`;
    }
    await this.repository.save(appointment);

    logger.info("Consulta cancelada", { appointmentId: id, userId });
    return appointment;
  }


  private ensureScheduled(appointment: Appointment): void {
    if (appointment.status !== AppointmentStatus.SCHEDULED) {
      throw new AppError(
        `Consulta com status '${appointment.status}' nao pode ser alterada. Somente consultas 'scheduled' podem ser atendidas ou canceladas.`,
        409
      );
    }
  }

  private isUniqueViolation(error: unknown): boolean {
    return typeof error === "object" && error !== null && (error as { code?: string }).code === "23505";
  }

  private validateSchedule(body: RequestBody): ScheduleAppointmentDTO {
    const errors: string[] = [];

    if (!isUuid(body.doctorId)) errors.push("'doctorId' e obrigatorio e deve ser um UUID.");
    if (!isUuid(body.patientId)) errors.push("'patientId' e obrigatorio e deve ser um UUID.");
    if (!parseDateTime(body.dateTime)) {
      errors.push("'dateTime' e obrigatoria no formato ISO 8601 (ex.: 2026-12-01T14:30:00-03:00).");
    }
    if (body.notes !== undefined && body.notes !== null && typeof body.notes !== "string") {
      errors.push("'notes' deve ser um texto.");
    }
    throwIfErrors(errors);

    return {
      doctorId: String(body.doctorId),
      patientId: String(body.patientId),
      dateTime: String(body.dateTime),
      notes: optionalString(body.notes),
    };
  }

  private parseFilters(query: Record<string, unknown>): AppointmentFiltersDTO {
    const errors: string[] = [];
    const filters: AppointmentFiltersDTO = {};

    const status = queryString(query.status);
    if (status) {
      if (VALID_STATUSES.includes(status)) filters.status = status as AppointmentStatus;
      else errors.push(`'status' deve ser um destes: ${VALID_STATUSES.join(", ")}.`);
    }

    const doctorId = queryString(query.doctorId);
    if (doctorId) {
      if (isUuid(doctorId)) filters.doctorId = doctorId;
      else errors.push("'doctorId' deve ser um UUID.");
    }

    const patientId = queryString(query.patientId);
    if (patientId) {
      if (isUuid(patientId)) filters.patientId = patientId;
      else errors.push("'patientId' deve ser um UUID.");
    }

    const startDate = queryString(query.startDate);
    if (startDate) {
      const parsed = isValidDateOnly(startDate) ? new Date(`${startDate}T00:00:00`) : parseDateTime(startDate);
      if (parsed) filters.startDate = parsed;
      else errors.push("'startDate' deve ser uma data valida (AAAA-MM-DD).");
    }

    const endDate = queryString(query.endDate);
    if (endDate) {
      const parsed = isValidDateOnly(endDate) ? new Date(`${endDate}T23:59:59.999`) : parseDateTime(endDate);
      if (parsed) filters.endDate = parsed;
      else errors.push("'endDate' deve ser uma data valida (AAAA-MM-DD).");
    }

    if (filters.startDate && filters.endDate && filters.startDate > filters.endDate) {
      errors.push("'startDate' nao pode ser maior que 'endDate'.");
    }

    throwIfErrors(errors);
    return filters;
  }
}