import { AppointmentStatus } from "../entities/Appointment";

export interface AppointmentsByStatusDTO {
  status: AppointmentStatus;
  total: number;
}

export interface AppointmentsByDoctorDTO {
  doctorId: string;
  doctorName: string;
  crm: string;
  specialty: string;
  total: number;
}

export interface DoctorsBySpecialtyDTO {
  specialtyId: string;
  specialty: string;
  totalDoctors: number;
}