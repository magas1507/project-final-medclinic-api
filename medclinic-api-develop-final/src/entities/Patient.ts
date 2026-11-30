import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";

import { Appointment } from "./Appointment";


@Unique("UQ_patients_cpf", ["cpf"])
@Entity("patients")
export class Patient {
  @PrimaryGeneratedColumn("uuid", { primaryKeyConstraintName: "PK_patients" })
  id!: string;

  @Column({ type: "varchar", length: 150 })
  name!: string;


  @Column({ type: "varchar", length: 11 })
  cpf!: string;


  @Column({ type: "date", name: "birth_date" })
  birthDate!: string;

  @Column({ type: "varchar", length: 150 })
  email!: string;

  @Column({ type: "varchar", length: 20, nullable: true })
  phone!: string | null;

  @OneToMany(() => Appointment, (appointment) => appointment.patient)
  appointments!: Appointment[];

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}