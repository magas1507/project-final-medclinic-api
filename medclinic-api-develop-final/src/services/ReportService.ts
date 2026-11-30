import {
  AppointmentsByDoctorDTO,
  AppointmentsByStatusDTO,
  DoctorsBySpecialtyDTO,
} from "../dtos/ReportDTO";
import { Patient } from "../entities/Patient";
import { ReportRepository } from "../repositories/ReportRepository";
import { buildPaginatedResult, PaginatedResult, PaginationParams } from "../utils/pagination";

export class ReportService {
  private repository: ReportRepository;

  constructor() {
    this.repository = new ReportRepository();
  }

  async appointmentsByStatus(): Promise<AppointmentsByStatusDTO[]> {
    return this.repository.appointmentsByStatus();
  }

  async appointmentsByDoctor(): Promise<AppointmentsByDoctorDTO[]> {
    return this.repository.appointmentsByDoctor();
  }

  async doctorsBySpecialty(): Promise<DoctorsBySpecialtyDTO[]> {
    return this.repository.doctorsBySpecialty();
  }

  async patientsWithScheduledAppointments(pagination: PaginationParams): Promise<PaginatedResult<Patient>> {
    const [data, total] = await this.repository.patientsWithScheduledAppointments(pagination);
    return buildPaginatedResult(data, total, pagination);
  }
}