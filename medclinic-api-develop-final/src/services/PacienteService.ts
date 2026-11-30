import { PacienteFiltersDTO, PacienteInputDTO } from "../dtos/PacienteDTO";
import { Paciente } from "../entities/Paciente";
import { PacienteRepository } from "../repositories/PacienteRepository";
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

export class PacienteService {
  private repository: PacienteRepository;

  constructor() {
    this.repository = new PacienteRepository();
  }

  async list(filters: PacienteFiltersDTO, pagination: PaginationParams): Promise<PaginatedResult<Paciente>> {
    const normalized: PacienteFiltersDTO = {
      ...filters,
      cpf: filters.cpf ? onlyDigits(filters.cpf) : undefined,
    };
    const [data, total] = await this.repository.findPaginated(normalized, pagination);
    return buildPaginatedResult(data, total, pagination);
  }

  async getById(id: string): Promise<Paciente> {
    assertUuid(id);
    const paciente = await this.repository.findById(id);
    if (!paciente) {
      throw new AppError("Paciente nao encontrado.", 404);
    }
    return paciente;
  }

  async create(body: RequestBody): Promise<Paciente> {
    const data = this.validate(body);
    await this.ensureCpfDisponivel(data.cpf);
    return this.repository.save(this.repository.create(data));
  }

  async update(id: string, body: RequestBody): Promise<Paciente> {
    const paciente = await this.getById(id);
    const data = this.validate(body);
    await this.ensureCpfDisponivel(data.cpf, id);

    Object.assign(paciente, data);
    return this.repository.save(paciente);
  }

  async remove(id: string): Promise<void> {
    const paciente = await this.getById(id);

    if ((await this.repository.countConsultas(id)) > 0) {
      throw new AppError("Nao e possivel remover: o paciente possui consultas registradas.", 409);
    }

    await this.repository.remove(paciente);
  }

  // ---------- regras auxiliares ----------

  private async ensureCpfDisponivel(cpf: string, ignoreId?: string): Promise<void> {
    if (await this.repository.existsByCpf(cpf, ignoreId)) {
      throw new AppError("Ja existe um paciente cadastrado com este CPF.", 409);
    }
  }

  private validate(body: RequestBody): PacienteInputDTO {
    const errors: string[] = [];

    if (!isNonEmptyString(body.nome, 3)) errors.push("'nome' e obrigatorio (minimo 3 caracteres).");
    if (!isValidCpf(body.cpf)) errors.push("'cpf' e obrigatorio e deve ser um CPF valido.");
    if (!isValidEmail(body.email)) errors.push("'email' e obrigatorio e deve ser valido.");

    if (!isValidDateOnly(body.dataNascimento)) {
      errors.push("'dataNascimento' e obrigatoria no formato AAAA-MM-DD.");
    } else if (new Date(`${body.dataNascimento}T00:00:00Z`) > new Date()) {
      errors.push("'dataNascimento' nao pode ser uma data futura.");
    }

    if (body.telefone !== undefined && body.telefone !== null && typeof body.telefone !== "string") {
      errors.push("'telefone' deve ser um texto.");
    }
    throwIfErrors(errors);

    return {
      nome: String(body.nome).trim(),
      cpf: onlyDigits(String(body.cpf)),
      dataNascimento: String(body.dataNascimento),
      email: String(body.email).trim().toLowerCase(),
      telefone: optionalString(body.telefone),
    };
  }
}
