import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";

import { Appointment } from "./Appointment";
import { Specialty } from "./Specialty";

@Unique("UQ_doctors_crm", ["crm"])
@Entity("doctors")
export class Doctor {
  @PrimaryGeneratedColumn("uuid", { primaryKeyConstraintName: "PK_doctors" })
  id!: string;

  @Column({ type: "varchar", length: 150 })
  name!: string;


  @Column({ type: "varchar", length: 20 })
  crm!: string;

  @Column({ type: "varchar", length: 150 })
  email!: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  phone!: string | null;


  @Column({ type: "uuid", name: "specialty_id" })
  specialtyId!: string;

  @ManyToOne(() => Specialty, (specialty) => specialty.doctors, {
    nullable: false,
    onDelete: "RESTRICT",
  })
  @JoinColumn({ name: "specialty_id", foreignKeyConstraintName: "FK_doctors_specialty" })
  specialty!: Specialty;

  @OneToMany(() => Appointment, (appointment) => appointment.doctor)
  appointments!: Appointment[];

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}