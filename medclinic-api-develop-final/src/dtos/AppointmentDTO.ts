import { AppointmentStatus } from "../entities/Appointment";


export interface ScheduleAppointmentDTO {
  doctorId: string;
  patientId: string;
  dateTime: string;
  notes?: string | null;
}

export interface AttendanceDTO {
  notes: string;
}


export interface CancellationDTO {
  reason?: string;
}


export interface AppointmentFiltersDTO {
  status?: AppointmentStatus;
  doctorId?: string;
  patientId?: string;
  startDate?: Date;
  endDate?: Date;
}