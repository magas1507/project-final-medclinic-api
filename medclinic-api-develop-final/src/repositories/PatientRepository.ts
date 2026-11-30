import { FindOptionsWhere, ILike, Not, Repository } from "typeorm";

import { AppDataSource } from "../database/data-source";
import { PatientFiltersDTO } from "../dtos/PatientDTO";
import { Appointment } from "../entities/Appointment";
import { Patient } from "../entities/Patient";
import { PaginationParams } from "../utils/pagination";

export class PatientRepository {
  private repository: Repository<Patient>;
  private appointmentRepository: Repository<Appointment>;

  constructor() {
    this.repository = AppDataSource.getRepository(Patient);
    this.appointmentRepository = AppDataSource.getRepository(Appointment);
  }

  async findPaginated(
    filters: PatientFiltersDTO,
    pagination: PaginationParams
  ): Promise<[Patient[], number]> {
    const where: FindOptionsWhere<Patient> = {};
    if (filters.name) where.name = ILike(`%${filters.name}%`);
    if (filters.cpf) where.cpf = filters.cpf;

    return this.repository.findAndCount({
      where,
      order: { name: "ASC" },
      skip: pagination.skip,
      take: pagination.limit,
    });
  }

  async findById(id: string): Promise<Patient | null> {
    return this.repository.findOne({ where: { id } });
  }

  async existsByCpf(cpf: string, ignoreId?: string): Promise<boolean> {
    return this.repository.exists({
      where: { cpf, ...(ignoreId ? { id: Not(ignoreId) } : {}) },
    });
  }

  async countAppointments(patientId: string): Promise<number> {
    return this.appointmentRepository.count({ where: { patientId } });
  }

  create(data: Partial<Patient>): Patient {
    return this.repository.create(data);
  }

  async save(patient: Patient): Promise<Patient> {
    return this.repository.save(patient);
  }

  async remove(patient: Patient): Promise<void> {
    await this.repository.remove(patient);
  }
}