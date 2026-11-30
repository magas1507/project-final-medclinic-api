import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateTables1794792393449 implements MigrationInterface {
  name = "CreateTables1794792393449";

  public async up(queryRunner: QueryRunner): Promise<void> {

    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "pgcrypto"`);


    await queryRunner.query(`
      DO $$ BEGIN
        IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'users_role_enum') THEN
          CREATE TYPE "users_role_enum" AS ENUM ('admin', 'attendant');
        END IF;
      END $$;
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "users" (
        "id"         uuid NOT NULL DEFAULT gen_random_uuid(),
        "name"       varchar(150) NOT NULL,
        "email"      varchar(150) NOT NULL,
        "password"   varchar NOT NULL,
        "role"       "users_role_enum" NOT NULL DEFAULT 'attendant',
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_users_email" UNIQUE ("email")
      )
    `);

    await queryRunner.query(
      `ALTER TABLE "users" ALTER COLUMN "created_at" TYPE TIMESTAMP WITH TIME ZONE`
    );


    await queryRunner.query(`
      CREATE TABLE "specialties" (
        "id"         uuid NOT NULL DEFAULT gen_random_uuid(),
        "name"       varchar(100) NOT NULL,
        "description"  text,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_specialties" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_specialties_name" UNIQUE ("name")
      )
    `);


    await queryRunner.query(`
      CREATE TABLE "doctors" (
        "id"               uuid NOT NULL DEFAULT gen_random_uuid(),
        "name"             varchar(150) NOT NULL,
        "crm"              varchar(20) NOT NULL,
        "email"            varchar(150) NOT NULL,
        "phone"         varchar(20),
        "specialty_id" uuid NOT NULL,
        "created_at"       TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at"       TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_doctors" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_doctors_crm" UNIQUE ("crm"),
        CONSTRAINT "FK_doctors_specialty" FOREIGN KEY ("specialty_id")
          REFERENCES "specialties"("id") ON DELETE RESTRICT
      )
    `);


    await queryRunner.query(`
      CREATE TABLE "patients" (
        "id"              uuid NOT NULL DEFAULT gen_random_uuid(),
        "name"            varchar(150) NOT NULL,
        "cpf"             varchar(11) NOT NULL,
        "birth_date" date NOT NULL,
        "email"           varchar(150) NOT NULL,
        "phone"        varchar(20),
        "created_at"      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at"      TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_patients" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_patients_cpf" UNIQUE ("cpf")
      )
    `);


    await queryRunner.query(
      `CREATE TYPE "appointments_status_enum" AS ENUM ('scheduled', 'completed', 'canceled')`
    );
    await queryRunner.query(`
      CREATE TABLE "appointments" (
        "id"          uuid NOT NULL DEFAULT gen_random_uuid(),
        "doctor_id"   uuid NOT NULL,
        "patient_id" uuid NOT NULL,
        "date_time"   TIMESTAMP WITH TIME ZONE NOT NULL,
        "status"      "appointments_status_enum" NOT NULL DEFAULT 'scheduled',
        "notes" text,
        "created_at"  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at"  TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_appointments" PRIMARY KEY ("id"),
        CONSTRAINT "FK_appointments_doctor" FOREIGN KEY ("doctor_id")
          REFERENCES "doctors"("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_appointments_patient" FOREIGN KEY ("patient_id")
          REFERENCES "patients"("id") ON DELETE RESTRICT
      )
    `);


    await queryRunner.query(`
      CREATE UNIQUE INDEX "UQ_appointment_doctor_time_scheduled"
        ON "appointments" ("doctor_id", "date_time") WHERE "status" = 'scheduled'
    `);

    await queryRunner.query(`CREATE INDEX "IDX_appointments_patient" ON "appointments" ("patient_id")`);
    await queryRunner.query(`CREATE INDEX "IDX_appointments_date_time" ON "appointments" ("date_time")`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "appointments"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "appointments_status_enum"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "patients"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "doctors"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "specialties"`);
  }
}