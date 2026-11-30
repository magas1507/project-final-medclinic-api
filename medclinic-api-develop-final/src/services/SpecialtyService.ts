import { SpecialtyFiltersDTO, SpecialtyInputDTO } from "../dtos/SpecialtyDTO";
import { Specialty } from "../entities/Specialty";
import { SpecialtyRepository } from "../repositories/SpecialtyRepository";
import { AppError } from "../utils/AppError";
import { buildPaginatedResult, PaginatedResult, PaginationParams } from "../utils/pagination";
import {
  assertUuid,
  isNonEmptyString,
  optionalString,
  RequestBody,
  throwIfErrors,
} from "../utils/validation";

export class SpecialtyService {
  private repository: SpecialtyRepository;

  constructor() {
    this.repository = new SpecialtyRepository();
  }

  async list(
    filters: SpecialtyFiltersDTO,
    pagination: PaginationParams
  ): Promise<PaginatedResult<Specialty>> {
    const [data, total] = await this.repository.findPaginated(filters, pagination);
    return buildPaginatedResult(data, total, pagination);
  }

  async getById(id: string): Promise<Specialty> {
    assertUuid(id);
    const specialty = await this.repository.findById(id);
    if (!specialty) {
      throw new AppError("Especialidade nao encontrada.", 404);
    }
    return specialty;
  }

  async create(body: RequestBody): Promise<Specialty> {
    const data = this.validate(body);
    await this.ensureNameAvailable(data.name);

    return this.repository.save(this.repository.create(data));
  }

  async update(id: string, body: RequestBody): Promise<Specialty> {
    const specialty = await this.getById(id); // 404 se não existir
    const data = this.validate(body);
    await this.ensureNameAvailable(data.name, id);

    specialty.name = data.name;
    specialty.description = data.description ?? null;
    return this.repository.save(specialty);
  }

  async remove(id: string): Promise<void> {
    const specialty = await this.getById(id);
    const totalDoctors = await this.repository.countDoctors(id);
    if (totalDoctors > 0) {
      throw new AppError(
        `Nao e possivel remover: existem ${totalDoctors} medico(s) vinculado(s) a esta especialidade.`,
        409
      );
    }

    await this.repository.remove(specialty);
  }

  private async ensureNameAvailable(name: string, ignoreId?: string): Promise<void> {
    if (await this.repository.existsByName(name, ignoreId)) {
      throw new AppError("Ja existe uma especialidade com este nome.", 409);
    }
  }

  private validate(body: RequestBody): SpecialtyInputDTO {
    const errors: string[] = [];

    if (!isNonEmptyString(body.name, 2)) {
      errors.push("'name' e obrigatorio e deve ter ao menos 2 caracteres.");
    } else if (body.name.trim().length > 100) {
      errors.push("'name' deve ter no maximo 100 caracteres.");
    }
    if (body.description !== undefined && body.description !== null && typeof body.description !== "string") {
      errors.push("'description' deve ser um texto.");
    }
    throwIfErrors(errors);

    return {
      name: String(body.name).trim(),
      description: optionalString(body.description),
    };
  }
}