import { FindOptionsWhere, ILike, Not, Repository } from "typeorm";

import { AppDataSource } from "../database/data-source";
import { DoctorFiltersDTO } from "../dtos/DoctorDTO";
import { Appointment } from "../entities/Appointment";
import { Doctor } from "../entities/Doctor";
import { PaginationParams } from "../utils/pagination";

export class DoctorRepository {
  private repository: Repository<Doctor>;
  private appointmentRepository: Repository<Appointment>;

  constructor() {
    this.repository = AppDataSource.getRepository(Doctor);
    this.appointmentRepository = AppDataSource.getRepository(Appointment);
  }

  async findPaginated(
    filters: DoctorFiltersDTO,
    pagination: PaginationParams
  ): Promise<[Doctor[], number]> {
    const where: FindOptionsWhere<Doctor> = {};
    if (filters.name) where.name = ILike(`%${filters.name}%`);
    if (filters.specialtyId) where.specialtyId = filters.specialtyId;

    return this.repository.findAndCount({
      where,
      relations: { specialty: true },
      order: { name: "ASC" },
      skip: pagination.skip,
      take: pagination.limit,
    });
  }

  async findById(id: string): Promise<Doctor | null> {
    return this.repository.findOne({ where: { id }, relations: { specialty: true } });
  }

  async existsByCrm(crm: string, ignoreId?: string): Promise<boolean> {
    return this.repository.exists({
      where: { crm, ...(ignoreId ? { id: Not(ignoreId) } : {}) },
    });
  }

  async countAppointments(doctorId: string): Promise<number> {
    return this.appointmentRepository.count({ where: { doctorId } });
  }

  create(data: Partial<Doctor>): Doctor {
    return this.repository.create(data);
  }

  async save(doctor: Doctor): Promise<Doctor> {
    return this.repository.save(doctor);
  }

  async remove(doctor: Doctor): Promise<void> {
    await this.repository.remove(doctor);
  }
}