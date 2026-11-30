CREATE EXTENSION IF NOT EXISTS "pgcrypto";

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'users_role_enum') THEN
    CREATE TYPE "users_role_enum" AS ENUM ('admin', 'attendant');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS "users" (
  "id"         uuid NOT NULL DEFAULT gen_random_uuid(),
  "name"       varchar(150) NOT NULL,
  "email"      varchar(150) NOT NULL,
  "password"   varchar NOT NULL,
  "role"       "users_role_enum" NOT NULL DEFAULT 'attendant',
  "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT "PK_users" PRIMARY KEY ("id"),
  CONSTRAINT "UQ_users_email" UNIQUE ("email")
);

ALTER TABLE "users" ALTER COLUMN "created_at" TYPE TIMESTAMP WITH TIME ZONE;

CREATE TABLE "specialties" (
  "id"         uuid NOT NULL DEFAULT gen_random_uuid(),
  "name"       varchar(100) NOT NULL,
  "description"  text,
  "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  CONSTRAINT "PK_specialties" PRIMARY KEY ("id"),
  CONSTRAINT "UQ_specialties_name" UNIQUE ("name")
);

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
);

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
);

CREATE TYPE "appointments_status_enum" AS ENUM ('scheduled', 'completed', 'canceled');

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
);

CREATE UNIQUE INDEX "UQ_appointment_doctor_time_scheduled"
  ON "appointments" ("doctor_id", "date_time") WHERE "status" = 'scheduled';

CREATE INDEX "IDX_appointments_patient" ON "appointments" ("patient_id");

CREATE INDEX "IDX_appointments_date_time" ON "appointments" ("date_time");