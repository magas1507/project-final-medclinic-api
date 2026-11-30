import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  Unique,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";

import { Doctor } from "./Doctor";


@Unique("UQ_specialties_name", ["name"])
@Entity("specialties")
export class Specialty {
  @PrimaryGeneratedColumn("uuid", { primaryKeyConstraintName: "PK_specialties" })
  id!: string;

  @Column({ type: "varchar", length: 100 })
  name!: string;

  @Column({ type: "text", nullable: true })
  description!: string | null;

  @OneToMany(() => Doctor, (doctor) => doctor.specialty)
  doctors!: Doctor[];

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt!: Date;
}