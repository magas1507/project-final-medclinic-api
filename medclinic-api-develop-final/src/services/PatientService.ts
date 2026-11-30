import { PatientFiltersDTO, PatientInputDTO } from "../dtos/PatientDTO";
import { Patient } from "../entities/Patient";
import { PatientRepository } from "../repositories/PatientRepository";
import { AppError } from "../utils/AppError";
import { buildPaginatedResult, PaginatedResult, PaginationParams } from "../utils/pagination";
import {
  assertUuid,
  isNonEmptyString,
  isValidCpf,
  isValidDateOnly,
  isValidEmail,
  onlyDigits,
  optionalString,
  RequestBody,
  throwIfErrors,
} from "../utils/validation";

export class PatientService {
  private repository: PatientRepository;

  constructor() {
    this.repository = new PatientRepository();
  }

  async list(filters: PatientFiltersDTO, pagination: PaginationParams): Promise<PaginatedResult<Patient>> {
    const normalized: PatientFiltersDTO = {
      ...filters,
      cpf: filters.cpf ? onlyDigits(filters.cpf) : undefined,
    };
    const [data, total] = await this.repository.findPaginated(normalized, pagination);
    return buildPaginatedResult(data, total, pagination);
  }

  async getById(id: string): Promise<Patient> {
    assertUuid(id);
    const patient = await this.repository.findById(id);
    if (!patient) {
      throw new AppError("Paciente nao encontrado.", 404);
    }
    return patient;
  }

  async create(body: RequestBody): Promise<Patient> {
    const data = this.validate(body);
    await this.ensureCpfAvailable(data.cpf);
    return this.repository.save(this.repository.create(data));
  }

  async update(id: string, body: RequestBody): Promise<Patient> {
    const patient = await this.getById(id);
    const data = this.validate(body);
    await this.ensureCpfAvailable(data.cpf, id);

    Object.assign(patient, data);
    return this.repository.save(patient);
  }

  async remove(id: string): Promise<void> {
    const patient = await this.getById(id);

    if ((await this.repository.countAppointments(id)) > 0) {
      throw new AppError("Nao e possivel remover: o paciente possui consultas registradas.", 409);
    }

    await this.repository.remove(patient);
  }


  private async ensureCpfAvailable(cpf: string, ignoreId?: string): Promise<void> {
    if (await this.repository.existsByCpf(cpf, ignoreId)) {
      throw new AppError("Ja existe um paciente cadastrado com este CPF.", 409);
    }
  }

  private validate(body: RequestBody): PatientInputDTO {
    const errors: string[] = [];

    if (!isNonEmptyString(body.name, 3)) errors.push("'name' e obrigatorio (minimo 3 caracteres).");
    if (!isValidCpf(body.cpf)) errors.push("'cpf' e obrigatorio e deve ser um CPF valido.");
    if (!isValidEmail(body.email)) errors.push("'email' e obrigatorio e deve ser valido.");

    if (!isValidDateOnly(body.birthDate)) {
      errors.push("'birthDate' e obrigatoria no formato AAAA-MM-DD.");
    } else if (new Date(`${body.birthDate}T00:00:00Z`) > new Date()) {
      errors.push("'birthDate' nao pode ser uma data futura.");
    }

    if (body.phone !== undefined && body.phone !== null && typeof body.phone !== "string") {
      errors.push("'phone' deve ser um texto.");
    }
    throwIfErrors(errors);

    return {
      name: String(body.name).trim(),
      cpf: onlyDigits(String(body.cpf)),
      birthDate: String(body.birthDate),
      email: String(body.email).trim().toLowerCase(),
      phone: optionalString(body.phone),
    };
  }
}