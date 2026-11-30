# 🏥 MedClinic API

REST API for managing a medical clinic: **specialties, doctors, patients, appointment scheduling, attendance, cancellation and management reports**, with JWT authentication, role-based access control (RBAC), Swagger documentation, Winston logging, and CORS and Rate Limiting protection.

> Recovery Project for Module 02 — *Aplicações Web Profissionais: Express, Node.js e DevOps* (SENAI/SC · LAB365). It continues the MedClinic API from Stage 1 (authentication and authorization).

---

## 📌 The problem it solves

Small clinics often manage their schedules with spreadsheets or paper, which leads to **double bookings, lost history and no control over who can see or change the data**. MedClinic API centralizes this data and enforces the business rules automatically:

- a doctor **cannot** have two scheduled appointments at the same time (409);
- appointments can only be booked for **future** dates;
- the status follows the flow **scheduled → completed** or **scheduled → canceled**, and finished appointments cannot be changed;
- a specialty that still has doctors linked to it cannot be deleted;
- the Attendant handles day-to-day work (patients and appointments), while only the Administrator manages the base records and sees the reports.

---

## 🛠️ Technologies

| Category | Technology |
|---|---|
| Runtime / language | **Node.js** + **TypeScript** (`strict` mode, no `any`) |
| Web framework | **Express 5** |
| Database / ORM | **PostgreSQL 16** + **TypeORM** (entities with decorators, migrations, QueryBuilder) |
| Authentication | **JWT** (`jsonwebtoken`) with expiration + **bcryptjs** (password hashing) |
| Documentation | **Swagger / OpenAPI 3** (`swagger-jsdoc` + `swagger-ui-express`) |
| Logging | **Winston** (levels, timestamps, console + files) |
| Edge security | **cors** (origins from `.env`) + **express-rate-limit** (global and login/register) |
| Infrastructure | **Docker Compose** (PostgreSQL) and **dotenv** |

---

## 🧱 Architecture

Layered architecture (MVC). Each layer has a single responsibility and only talks to the next one:

```mermaid
flowchart LR
    C[Client<br/>Swagger / Postman] --> CORS[CORS] --> RL[Rate Limit] --> LOG[Request Logger]
    LOG --> R[Routes] --> AUTH[authMiddleware<br/>JWT] --> RBAC[roleMiddleware<br/>RBAC]
    RBAC --> CT[Controller] --> S[Service<br/>business rules] --> RP[Repository<br/>TypeORM] --> DB[(PostgreSQL)]
    S -. AppError .-> ERR[errorMiddleware<br/>standard JSON]
```

**Request flow:** `CORS → Rate Limiting → Logger → JSON → Route → Authentication (JWT) → Authorization (RBAC) → Controller → Service → Repository → Database`. Any error at any step goes to the `errorMiddleware`, which responds with standardized JSON and writes it to the log.

### Data model

```mermaid
erDiagram
    SPECIALTIES ||--o{ DOCTORS : has
    DOCTORS ||--o{ APPOINTMENTS : attends
    PATIENTS ||--o{ APPOINTMENTS : books
    USERS {
      uuid id PK
      varchar name
      varchar email UK
      varchar password "bcrypt hash"
      enum role "admin | attendant"
    }
    SPECIALTIES {
      uuid id PK
      varchar name UK
      text description
    }
    DOCTORS {
      uuid id PK
      varchar name
      varchar crm UK
      varchar email
      varchar phone
      uuid specialty_id FK
    }
    PATIENTS {
      uuid id PK
      varchar name
      varchar cpf UK
      date birth_date
      varchar email
      varchar phone
    }
    APPOINTMENTS {
      uuid id PK
      uuid doctor_id FK
      uuid patient_id FK
      timestamptz date_time
      enum status "scheduled | completed | canceled"
      text notes
    }
```

Database constraints: foreign keys with `ON DELETE RESTRICT`, unique fields (`email`, specialty `name`, `crm`, `cpf`) and a **partial unique index** `(doctor_id, date_time) WHERE status = 'scheduled'`, which prevents double bookings even when two requests arrive at the same time.

---

## ▶️ How to run

### Prerequisites
- Node.js 20+ and npm
- PostgreSQL 16 (local) **or** Docker

### Step by step

```bash
# 1. Clone and install the dependencies
git clone <repository-url>
cd medclinic-api
npm install

# 2. Create the .env file from the example and adjust it if needed
cp .env.example .env          # on Windows (PowerShell): copy .env.example .env

# 3. Start PostgreSQL (Docker option)
docker compose up -d

# 4. Create the initial Administrator (this also runs the migrations)
npm run seed

# 5. Start the API in development mode
npm run dev
```

The API runs at **http://localhost:3000** and the documentation at **http://localhost:3000/api-docs**.

### Available scripts

| Script | What it does |
|---|---|
| `npm run dev` | Starts in development mode with auto-reload |
| `npm run build` | Compiles TypeScript into `dist/` |
| `npm start` | Runs the compiled version (`dist/server.js`) |
| `npm run typecheck` | Checks types without emitting files |
| `npm run migration:run` | Applies pending migrations |
| `npm run migration:revert` | Reverts the last migration |
| `npm run seed` | Creates the initial Administrator and sample specialties |

### Creating the database

The database is created **by TypeORM migrations** (`src/database/migrations`). They run automatically when the API starts (`migrationsRun: true`) or manually with `npm run migration:run`. `synchronize` is turned off, so nothing is created outside the migrations.

Manual alternative: `psql -U postgres -d medclinic_db -f src/database/schema.sql`.

> If you already had the Stage 1 database, the migration reuses the existing `users` table (it uses `IF NOT EXISTS`).

---

## ⚙️ Environment variables

All of them are documented in [`.env.example`](.env.example). The real `.env` is **not** versioned.

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | API port |
| `DB_HOST` / `DB_PORT` | `localhost` / `5432` | PostgreSQL server |
| `DB_USERNAME` / `DB_PASSWORD` | `postgres` / `postgres` | Database credentials |
| `DB_DATABASE` | `medclinic_db` | Database name |
| `JWT_SECRET` | — (**required**) | Token signing secret |
| `JWT_EXPIRES_IN` | `1h` | Token lifetime |
| `LOG_LEVEL` | `http` | Minimum log level (`error`, `warn`, `info`, `http`, `debug`) |
| `CORS_ORIGINS` | `http://localhost:3000` | Allowed origins (comma-separated) |
| `CORS_METHODS` | `GET,POST,PUT,PATCH,DELETE,OPTIONS` | Allowed methods |
| `CORS_ALLOWED_HEADERS` | `Content-Type,Authorization` | Allowed headers |
| `RATE_LIMIT_WINDOW_MS` / `RATE_LIMIT_MAX` | `900000` / `100` | Global limit per IP |
| `AUTH_RATE_LIMIT_WINDOW_MS` / `AUTH_RATE_LIMIT_MAX` | `900000` / `5` | Login and register limit per IP |
| `PAGINATION_DEFAULT_LIMIT` / `PAGINATION_MAX_LIMIT` | `10` / `50` | Default and maximum page size |
| `SEED_ADMIN_NAME` / `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` | see below | Seed Administrator data |

---

## 👤 Initial user and access roles

The `npm run seed` command creates (without duplicating if run again):

| Role | E-mail | Password |
|---|---|---|
| **Administrator** | `admin@medclinic.com` | `Admin@123` |

It also creates the specialties **Cardiologia**, **Dermatologia** and **Pediatria** to make testing easier.

Roles:
- **Administrator (`admin`)**: full access, including managing specialties and doctors, deleting patients and viewing reports.
- **Attendant (`attendant`)**: reads the records and manages patients and appointments. This is the role created by `POST /auth/register` (public registration **cannot** create Administrators, so nobody can promote themselves).

---

## 📚 Swagger documentation

Open **http://localhost:3000/api-docs**.

1. Run `POST /auth/login` with the Administrator credentials;
2. Copy the `token` value from the response;
3. Click **Authorize** 🔒, paste the token (without the word `Bearer`) and confirm;
4. Done: protected routes can now be tested directly from Swagger.

The JSON specification is available at `http://localhost:3000/api-docs.json` (it can be imported into Postman/Insomnia). Every endpoint has a summary, tag, parameters, request body, schemas and all possible responses (200/201/204, 400, 401, 403, 404, 409, 429 and 500).

---

## 🔗 Endpoints and roles

All routes, except the public ones, require `Authorization: Bearer <token>`.

| Method and route | Description | Roles |
|---|---|---|
| `POST /auth/register` | User registration (Attendant) | Public |
| `POST /auth/login` | Login and token issuance | Public |
| `GET /users/me` | Authenticated user data | Any authenticated user |
| `GET /api-docs` | Swagger UI | Public |
| `GET /specialties` · `GET /specialties/:id` | List (paginated) and get by id | Admin and Attendant |
| `POST` · `PUT /:id` · `DELETE /:id` on `/specialties` | Create, update, delete | Admin |
| `GET /doctors` · `GET /doctors/:id` | List (filters + pagination) and get by id | Admin and Attendant |
| `POST` · `PUT /:id` · `DELETE /:id` on `/doctors` | Create, update, delete | Admin |
| `GET /patients` · `GET /patients/:id` | List (filters + pagination) and get by id | Admin and Attendant |
| `POST /patients` · `PUT /patients/:id` | Create and update | Admin and Attendant |
| `DELETE /patients/:id` | Delete patient | Admin |
| `GET /appointments` · `GET /appointments/:id` | List (filters + pagination) and get by id | Admin and Attendant |
| `POST /appointments` | Schedule an appointment | Admin and Attendant |
| `PATCH /appointments/:id/attendance` | Record the appointment as completed (notes/diagnosis) | Admin and Attendant |
| `PATCH /appointments/:id/cancellation` | Cancel an appointment | Admin and Attendant |
| `GET /reports/appointments-by-status` | Appointments by status | Admin |
| `GET /reports/appointments-by-doctor` | Number of appointments per doctor | Admin |
| `GET /reports/doctors-by-specialty` | Doctors registered per specialty | Admin |
| `GET /reports/patients-with-scheduled-appointments` | Patients with scheduled appointments (paginated) | Admin |
| `GET /admin/ping` | Administrator role check (Stage 1) | Admin |

### English names × assignment suggestions

The code uses English names. The assignment allows the routes to be adapted (*"Os caminhos abaixo são uma sugestão e podem ser adaptados, desde que os perfis de acesso sejam respeitados"*). The mapping is:

| Assignment (item 5.1) | This API |
|---|---|
| `/especialidades` | `/specialties` |
| `/medicos` | `/doctors` |
| `/pacientes` | `/patients` |
| `/consultas` | `/appointments` |
| `/consultas/:id/atendimento` | `/appointments/:id/attendance` |
| `/consultas/:id/cancelamento` | `/appointments/:id/cancellation` |
| `/relatorios/consultas-por-medico` (and the others) | `/reports/appointments-by-doctor`, `/reports/appointments-by-status`, `/reports/doctors-by-specialty`, `/reports/patients-with-scheduled-appointments` |
| Especialidade, Médico, Paciente, Consulta | `Specialty`, `Doctor`, `Patient`, `Appointment` |
| status agendada / realizada / cancelada | `scheduled` / `completed` / `canceled` |
| nome, descricao, telefone, dataNascimento, dataHora, observacoes | `name`, `description`, `phone`, `birthDate`, `dateTime`, `notes` |

### Filters (query params)

| Listing | Filters |
|---|---|
| `/specialties` | `name` |
| `/doctors` | `name`, `specialtyId` |
| `/patients` | `name`, `cpf` |
| `/appointments` | `status`, `doctorId`, `patientId`, `startDate`, `endDate` (`YYYY-MM-DD`) |

Example: `GET /appointments?status=scheduled&startDate=2026-12-01&endDate=2026-12-31&page=1&limit=10`

### Pagination

Every listing accepts `page` (default 1) and `limit` (default 10, **maximum 50**) and returns:

```json
{
  "data": [ ... ],
  "meta": { "total": 42, "page": 1, "limit": 10, "totalPages": 5 }
}
```

### Request examples

```http
POST /appointments
Authorization: Bearer <token>
Content-Type: application/json

{
  "doctorId": "doctor-uuid",
  "patientId": "patient-uuid",
  "dateTime": "2026-12-01T14:30:00-03:00",
  "notes": "First appointment"
}
```

```http
PATCH /appointments/{id}/attendance
{ "notes": "Patient with mild hypertension. Follow-up in 30 days." }
```

---

## ❗ Error handling

Every error response uses the same format (the API messages are in Portuguese):

```json
{
  "status": "error",
  "statusCode": 400,
  "message": "Dados invalidos.",
  "details": ["'cpf' e obrigatorio e deve ser um CPF valido."],
  "path": "/patients",
  "timestamp": "2026-11-16T01:33:36.803Z"
}
```

| Status | When it happens |
|---|---|
| `400` | Missing required fields, invalid type/format (CPF, e-mail, dates, UUID), malformed JSON, appointment date in the past |
| `401` | Missing, malformed, invalid or expired token; invalid login credentials |
| `403` | Role without permission for the route; origin blocked by CORS |
| `404` | Record not found or route not found |
| `409` | Duplicates (name, CRM, CPF, e-mail), doctor's time slot already taken, deletion blocked by a link, appointment already completed/canceled |
| `429` | Request limit exceeded |
| `500` | Unexpected failure (details only in the log) |

---

## 📝 Logging (Winston)

- Configuration in `src/config/logger.ts`.
- Levels: `error`, `warn`, `info`, `http`, `debug`. The minimum level is set by **`LOG_LEVEL`** in `.env` (default `http`; use `debug` for more detail or `warn` for less).
- Format: `YYYY-MM-DD HH:mm:ss [level]: message {metadata}`.
- Destinations:
  - **console** (colored);
  - **`logs/error.log`**: errors only;
  - **`logs/combined.log`**: everything.
- What is logged: every HTTP request (method, route, status and response time), successful and failed logins, denied access (401/403), errors handled by the middleware, exceeded request limits, origins blocked by CORS and business operations (scheduling, attendance and cancellation of appointments).
- Passwords, hashes and tokens are **never** logged. The `logs/` folder is in `.gitignore`.

---

## 🛡️ CORS and Rate Limiting

- **CORS** (`src/config/cors.ts`): only origins listed in `CORS_ORIGINS` are accepted; methods and headers come from `CORS_METHODS` and `CORS_ALLOWED_HEADERS`. Unauthorized origins get **403**. Requests without an `Origin` header (Postman, curl) are accepted because they don't come from a browser.
- **Rate Limiting** (`src/middlewares/rateLimiter.ts`):
  - global: `RATE_LIMIT_MAX` requests per `RATE_LIMIT_WINDOW_MS` per IP (default 100 / 15 min);
  - `POST /auth/login` and `POST /auth/register`: `AUTH_RATE_LIMIT_MAX` attempts per window, with separate counters (default 5 / 15 min);
  - when exceeded: **429** with standardized JSON, `RateLimit`/`RateLimit-Policy` headers and a `warn` entry in the log.

---

## 🚀 Future improvements

- Automated tests with Jest and Supertest;
- Configurable appointment duration (block overlapping intervals, not just the exact same time);
- A route for Administrators to create other Administrators;
- Refresh tokens and logout with a revocation list;
- Rate limiting backed by Redis (for multiple instances);
- API Dockerfile and deployment (Render);
- A validation library such as Zod to reduce manual validation code.

---

## 📋 Project organization

- Task board: **[insert the Trello/GitHub Projects link here]**
- Git flow: `main` (delivery) ← `develop` ← one branch per feature: `feature/estrutura-base`, `feature/winston-logger`, `feature/database`, `feature/especialidades`, `feature/medicos`, `feature/pacientes`, `feature/consultas`, `feature/relatorios`, `feature/cors-rate-limit`, `feature/swagger-docs` and `docs/readme`.
