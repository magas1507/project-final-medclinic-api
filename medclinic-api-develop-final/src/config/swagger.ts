import path from "path";
import swaggerJsdoc from "swagger-jsdoc";

import { env } from "./env";

function errorResponse(description: string, statusCode: number, message: string) {
  return {
    description,
    content: {
      "application/json": {
        schema: { $ref: "#/components/schemas/Error" },
        example: {
          status: "error",
          statusCode,
          message,
          path: "/recurso",
          timestamp: "2026-11-15T22:00:00.000Z",
        },
      },
    },
  };
}

const uuid = { type: "string", format: "uuid", example: "3f1b7c9e-2a4d-4e8f-9b6a-1c2d3e4f5a6b" };
const timestamps = {
  createdAt: { type: "string", format: "date-time" },
  updatedAt: { type: "string", format: "date-time" },
};

const definition = {
  openapi: "3.0.3",
  info: {
    title: "MedClinic API",
    version: "2.0.0",
    description:
      "API REST de gestao de clinica medica: especialidades, medicos, pacientes, consultas e relatorios. " +
      "Faca login em **POST /auth/login**, copie o `token` e clique em **Authorize** para testar as rotas protegidas.",
  },
  servers: [{ url: `http://localhost:${env.port}`, description: "Servidor local" }],
  tags: [
    { name: "Auth", description: "Cadastro e login (publico)" },
    { name: "Users", description: "Usuario autenticado" },
    { name: "Admin", description: "Rotas de teste de perfil" },
    { name: "Specialties", description: "RF01" },
    { name: "Doctors", description: "RF02" },
    { name: "Patients", description: "RF03" },
    { name: "Appointments", description: "RF04 e RF05" },
    { name: "Reports", description: "RF08 (somente Administrador)" },
  ],
  components: {

    securitySchemes: {
      bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
    },

    parameters: {
      IdPath: { name: "id", in: "path", required: true, schema: uuid, description: "Identificador (UUID)" },
      Page: { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
      Limit: {
        name: "limit",
        in: "query",
        schema: { type: "integer", minimum: 1, maximum: env.pagination.maxLimit, default: env.pagination.defaultLimit },
        description: `Itens por pagina (maximo ${env.pagination.maxLimit}).`,
      },
    },

    schemas: {
      Error: {
        type: "object",
        properties: {
          status: { type: "string", example: "error" },
          statusCode: { type: "integer", example: 400 },
          message: { type: "string", example: "Dados invalidos." },
          details: { type: "array", items: { type: "string" }, example: ["'name' e obrigatorio."] },
          path: { type: "string", example: "/doctors" },
          timestamp: { type: "string", format: "date-time" },
        },
      },
      PaginationMeta: {
        type: "object",
        properties: {
          total: { type: "integer", example: 42 },
          page: { type: "integer", example: 1 },
          limit: { type: "integer", example: 10 },
          totalPages: { type: "integer", example: 5 },
        },
      },


      RegisterDTO: {
        type: "object",
        required: ["name", "email", "password"],
        properties: {
          name: { type: "string", example: "Maria Atendente" },
          email: { type: "string", format: "email", example: "maria@medclinic.com" },
          password: { type: "string", format: "password", minLength: 6, example: "Senha@123" },
        },
      },
      LoginDTO: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email", example: "admin@medclinic.com" },
          password: { type: "string", format: "password", example: "Admin@123" },
        },
      },
      User: {
        type: "object",
        properties: {
          id: uuid,
          name: { type: "string", example: "Administrador" },
          email: { type: "string", example: "admin@medclinic.com" },
          role: { type: "string", enum: ["admin", "attendant"] },
          createdAt: { type: "string", format: "date-time" },
        },
      },
      LoginResponse: {
        type: "object",
        properties: {
          token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
          user: { $ref: "#/components/schemas/User" },
        },
      },


      SpecialtyInput: {
        type: "object",
        required: ["name"],
        properties: {
          name: { type: "string", maxLength: 100, example: "Ortopedia" },
          description: { type: "string", nullable: true, example: "Sistema musculoesqueletico." },
        },
      },
      Specialty: {
        type: "object",
        properties: {
          id: uuid,
          name: { type: "string", example: "Ortopedia" },
          description: { type: "string", nullable: true },
          ...timestamps,
        },
      },
      SpecialtyPage: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/Specialty" } },
          meta: { $ref: "#/components/schemas/PaginationMeta" },
        },
      },


      DoctorInput: {
        type: "object",
        required: ["name", "crm", "email", "specialtyId"],
        properties: {
          name: { type: "string", example: "Dr. Joao Silva" },
          crm: { type: "string", example: "123456-SC", description: "Formato 123456 ou 123456-UF" },
          email: { type: "string", format: "email", example: "joao@medclinic.com" },
          phone: { type: "string", nullable: true, example: "(48) 99999-0000" },
          specialtyId: uuid,
        },
      },
      Doctor: {
        type: "object",
        properties: {
          id: uuid,
          name: { type: "string" },
          crm: { type: "string" },
          email: { type: "string" },
          phone: { type: "string", nullable: true },
          specialtyId: uuid,
          specialty: { $ref: "#/components/schemas/Specialty" },
          ...timestamps,
        },
      },
      DoctorPage: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/Doctor" } },
          meta: { $ref: "#/components/schemas/PaginationMeta" },
        },
      },


      PatientInput: {
        type: "object",
        required: ["name", "cpf", "birthDate", "email"],
        properties: {
          name: { type: "string", example: "Ana Souza" },
          cpf: { type: "string", example: "529.982.247-25", description: "Com ou sem mascara; validado pelos digitos verificadores" },
          birthDate: { type: "string", format: "date", example: "1990-05-20" },
          email: { type: "string", format: "email", example: "ana@email.com" },
          phone: { type: "string", nullable: true, example: "(48) 98888-1111" },
        },
      },
      Patient: {
        type: "object",
        properties: {
          id: uuid,
          name: { type: "string" },
          cpf: { type: "string", example: "52998224725" },
          birthDate: { type: "string", format: "date" },
          email: { type: "string" },
          phone: { type: "string", nullable: true },
          ...timestamps,
        },
      },
      PatientPage: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/Patient" } },
          meta: { $ref: "#/components/schemas/PaginationMeta" },
        },
      },


      AppointmentStatus: { type: "string", enum: ["scheduled", "completed", "canceled"] },
      ScheduleAppointmentInput: {
        type: "object",
        required: ["doctorId", "patientId", "dateTime"],
        properties: {
          doctorId: uuid,
          patientId: uuid,
          dateTime: { type: "string", format: "date-time", example: "2026-12-01T14:30:00-03:00" },
          notes: { type: "string", nullable: true, example: "Primeira consulta" },
        },
      },
      AttendanceInput: {
        type: "object",
        required: ["notes"],
        properties: {
          notes: { type: "string", example: "Paciente com hipertensao leve. Prescrito acompanhamento." },
        },
      },
      CancellationInput: {
        type: "object",
        properties: { reason: { type: "string", example: "Paciente solicitou remarcacao." } },
      },
      Appointment: {
        type: "object",
        properties: {
          id: uuid,
          doctorId: uuid,
          patientId: uuid,
          dateTime: { type: "string", format: "date-time" },
          status: { $ref: "#/components/schemas/AppointmentStatus" },
          notes: { type: "string", nullable: true },
          doctor: { $ref: "#/components/schemas/Doctor" },
          patient: { $ref: "#/components/schemas/Patient" },
          ...timestamps,
        },
      },
      AppointmentPage: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/Appointment" } },
          meta: { $ref: "#/components/schemas/PaginationMeta" },
        },
      },


      AppointmentsByStatus: {
        type: "object",
        properties: {
          data: {
            type: "array",
            items: {
              type: "object",
              properties: { status: { $ref: "#/components/schemas/AppointmentStatus" }, total: { type: "integer" } },
            },
          },
        },
      },
      AppointmentsByDoctor: {
        type: "object",
        properties: {
          data: {
            type: "array",
            items: {
              type: "object",
              properties: {
                doctorId: uuid,
                doctorName: { type: "string" },
                crm: { type: "string" },
                specialty: { type: "string" },
                total: { type: "integer" },
              },
            },
          },
        },
      },
      DoctorsBySpecialty: {
        type: "object",
        properties: {
          data: {
            type: "array",
            items: {
              type: "object",
              properties: {
                specialtyId: uuid,
                specialty: { type: "string" },
                totalDoctors: { type: "integer" },
              },
            },
          },
        },
      },
      PatientWithAppointments: {
        allOf: [
          { $ref: "#/components/schemas/Patient" },
          {
            type: "object",
            properties: { appointments: { type: "array", items: { $ref: "#/components/schemas/Appointment" } } },
          },
        ],
      },
      PatientsWithAppointmentsPage: {
        type: "object",
        properties: {
          data: { type: "array", items: { $ref: "#/components/schemas/PatientWithAppointments" } },
          meta: { $ref: "#/components/schemas/PaginationMeta" },
        },
      },
    },

    responses: {
      BadRequest: errorResponse("Dados invalidos", 400, "Dados invalidos."),
      Unauthorized: errorResponse("Nao autenticado (token ausente, invalido ou expirado)", 401, "Token de autenticacao nao informado."),
      Forbidden: errorResponse("Sem permissao para o perfil do usuario", 403, "Voce nao tem permissao para acessar este recurso."),
      NotFound: errorResponse("Registro inexistente", 404, "Registro nao encontrado."),
      Conflict: errorResponse("Conflito ou duplicidade", 409, "Registro duplicado."),
      TooManyRequests: errorResponse("Limite de requisicoes excedido", 429, "Muitas requisicoes. Tente novamente mais tarde."),
      InternalError: errorResponse("Falha inesperada", 500, "Erro interno no servidor."),
    },
  },
};

export const swaggerSpec = swaggerJsdoc({
  definition,

  apis: [path.join(__dirname, "..", "routes", "*.{ts,js}")],
});