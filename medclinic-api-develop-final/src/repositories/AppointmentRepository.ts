import { Between, FindOptionsWhere, LessThanOrEqual, MoreThanOrEqual, Repository } from "typeorm";

import { AppDataSource } from "../database/data-source";
import { AppointmentFiltersDTO } from "../dtos/AppointmentDTO";
import { Appointment, AppointmentStatus } from "../entities/Appointment";
import { PaginationParams } from "../utils/pagination";

export class AppointmentRepository {
  private repository: Repository<Appointment>;

  constructor() {
    this.repository = AppDataSource.getRepository(Appointment);
  }

  async findPaginated(
    filters: AppointmentFiltersDTO,
    pagination: PaginationParams
  ): Promise<[Appointment[], number]> {
    const where: FindOptionsWhere<Appointment> = {};
    if (filters.status) where.status = filters.status;
    if (filters.doctorId) where.doctorId = filters.doctorId;
    if (filters.patientId) where.patientId = filters.patientId;

    if (filters.startDate && filters.endDate) {
      where.dateTime = Between(filters.startDate, filters.endDate);
    } else if (filters.startDate) {
      where.dateTime = MoreThanOrEqual(filters.startDate);
    } else if (filters.endDate) {
      where.dateTime = LessThanOrEqual(filters.endDate);
    }

    return this.repository.findAndCount({
      where,
      relations: { doctor: { specialty: true }, patient: true },
      order: { dateTime: "ASC" },
      skip: pagination.skip,
      take: pagination.limit,
    });
  }

  async findById(id: string): Promise<Appointment | null> {
    return this.repository.findOne({
      where: { id },
      relations: { doctor: { specialty: true }, patient: true },
    });
  }

  async doctorHasAppointmentAt(doctorId: string, dateTime: Date): Promise<boolean> {
    return this.repository.exists({
      where: { doctorId, dateTime, status: AppointmentStatus.SCHEDULED },
    });
  }

  async patientHasAppointmentAt(patientId: string, dateTime: Date): Promise<boolean> {
    return this.repository.exists({
      where: { patientId, dateTime, status: AppointmentStatus.SCHEDULED },
    });
  }

  create(data: Partial<Appointment>): Appointment {
    return this.repository.create(data);
  }

  async save(appointment: Appointment): Promise<Appointment> {
    return this.repository.save(appointment);
  }
}