import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, Unique } from "typeorm";

export enum UserRole {
  ADMIN = "admin",
  ATTENDANT = "attendant",
}

@Unique("UQ_users_email", ["email"])
@Entity("users")
export class User {

  @PrimaryGeneratedColumn("uuid", { primaryKeyConstraintName: "PK_users" })
  id!: string;

  @Column({ type: "varchar", length: 150 })
  name!: string;

  @Column({ type: "varchar", length: 150 })
  email!: string;

  @Column({ type: "varchar" })
  password!: string;


  @Column({ type: "enum", enum: UserRole, default: UserRole.ATTENDANT })
  role!: UserRole;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt!: Date;
}