import { AppDataSource } from "../database/data-source";
import {
  AppointmentsByDoctorDTO,
  AppointmentsByStatusDTO,
  DoctorsBySpecialtyDTO,
} from "../dtos/ReportDTO";
import { Appointment, AppointmentStatus } from "../entities/Appointment";
import { Specialty } from "../entities/Specialty";
import { Doctor } from "../entities/Doctor";
import { Patient } from "../entities/Patient";
import { PaginationParams } from "../utils/pagination";

interface StatusRow { status: AppointmentStatus; total: string }
interface DoctorRow { doctorId: string; doctorName: string; crm: string; specialty: string; total: string }
interface SpecialtyRow { specialtyId: string; specialty: string; totalDoctors: string }

export class ReportRepository {

  async appointmentsByStatus(): Promise<AppointmentsByStatusDTO[]> {
    const rows = await AppDataSource.getRepository(Appointment)
      .createQueryBuilder("appointment")
      .select("appointment.status", "status")
      .addSelect("COUNT(appointment.id)", "total")
      .groupBy("appointment.status")
      .orderBy("total", "DESC")
      .getRawMany<StatusRow>();

    return rows.map((row) => ({ status: row.status, total: Number(row.total) }));
  }


  async appointmentsByDoctor(): Promise<AppointmentsByDoctorDTO[]> {
    const rows = await AppDataSource.getRepository(Doctor)
      .createQueryBuilder("doctor")
      .innerJoin("doctor.specialty", "specialty")
      .leftJoin("doctor.appointments", "appointment")
      .select("doctor.id", "doctorId")
      .addSelect("doctor.name", "doctorName")
      .addSelect("doctor.crm", "crm")
      .addSelect("specialty.name", "specialty")
      .addSelect("COUNT(appointment.id)", "total")
      .groupBy("doctor.id")
      .addGroupBy("specialty.name")
      .orderBy("total", "DESC")
      .addOrderBy("doctor.name", "ASC")
      .getRawMany<DoctorRow>();

    return rows.map((row) => ({ ...row, total: Number(row.total) }));
  }

  async doctorsBySpecialty(): Promise<DoctorsBySpecialtyDTO[]> {
    const rows = await AppDataSource.getRepository(Specialty)
      .createQueryBuilder("specialty")
      .leftJoin("specialty.doctors", "doctor")
      .select("specialty.id", "specialtyId")
      .addSelect("specialty.name", "specialty")
      .addSelect("COUNT(doctor.id)", "totalDoctors")
      .groupBy("specialty.id")
      .orderBy(`"totalDoctors"`, "DESC")
      .addOrderBy("specialty.name", "ASC")
      .getRawMany<SpecialtyRow>();

    return rows.map((row) => ({ ...row, totalDoctors: Number(row.totalDoctors) }));
  }


  async patientsWithScheduledAppointments(
    pagination: PaginationParams
  ): Promise<[Patient[], number]> {
    return AppDataSource.getRepository(Patient)
      .createQueryBuilder("patient")
      .innerJoinAndSelect("patient.appointments", "appointment", "appointment.status = :status", {
        status: AppointmentStatus.SCHEDULED,
      })
      .leftJoinAndSelect("appointment.doctor", "doctor")
      .leftJoinAndSelect("doctor.specialty", "specialty")
      .orderBy("patient.name", "ASC")
      .addOrderBy("appointment.dateTime", "ASC")
      .skip(pagination.skip)
      .take(pagination.limit)
      .getManyAndCount();
  }
}