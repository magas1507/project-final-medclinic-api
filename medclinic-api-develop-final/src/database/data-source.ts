import "reflect-metadata";
import path from "path";
import { DataSource } from "typeorm";

import { env } from "../config/env";
import { Appointment } from "../entities/Appointment";
import { Specialty } from "../entities/Specialty";
import { Doctor } from "../entities/Doctor";
import { Patient } from "../entities/Patient";
import { User } from "../entities/User";

export const AppDataSource = new DataSource({
  type: "postgres",
  host: env.db.host,
  port: env.db.port,
  username: env.db.username,
  password: env.db.password,
  database: env.db.database,


  synchronize: false,

  migrationsRun: true,

  uuidExtension: "pgcrypto",
  logging: false,
  entities: [User, Specialty, Doctor, Patient, Appointment],
  migrations: [path.join(__dirname, "migrations", "*.{ts,js}")],
});