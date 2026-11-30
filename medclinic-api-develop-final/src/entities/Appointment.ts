import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

import { Doctor } from "./Doctor";
import { Patient } from "./Patient";

export enum AppointmentStatus {
  SCHEDULED = "scheduled",
  COMPLETED = "completed",
  CANCELED = "canceled",
}

@Index("UQ_appointment_doctor_time_scheduled", ["doctorId", "dateTime"], {
  unique: true,
  where: `"status" = 'scheduled'`,
})
@Index("IDX_appointments_patient", ["patientId"])
@Index("IDX_appointments_date_time", ["dateTime"])
@Entity("appointments")
export class Appointment {
  @PrimaryGeneratedColumn("uuid", { primaryKeyConstraintName: "PK_appointments" })
  id!: string;

  @Column({ type: "uuid", name: "doctor_id" })
  doctorId!: string;

  @ManyToOne(() => Doctor, (doctor) => doctor.appointments, {
    nullable: false,
    onDelete: "RESTRICT",
  })
  @JoinColumn({ name: "doctor_id", foreignKeyConstraintName: "FK_appointments_doctor" })
  doctor!: Doctor;

  @Column({ type: "uuid", name: "patient_id" })
  patientId!: string;

  @ManyToOne(() => Patient, (patient) => patient.appointments, {
    nullable: false,
    onDelete: "RESTRICT",
  })
  @JoinColumn({ name: "patient_id", foreignKeyConstraintName: "FK_appointments_patient" })
  patient!: Patient;


  @Column({ type: "timestamptz", name: "date_time" })
  dateTime!: Date;

  @Column({ type: "enum", enum: AppointmentStatus, default: AppointmentStatus.SCHEDULED })
  status!: AppointmentStatus;

  @Column({ type: "text", nullable: true })
  notes!: string | null;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}