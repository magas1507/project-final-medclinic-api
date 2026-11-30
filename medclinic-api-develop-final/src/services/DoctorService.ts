import { DoctorFiltersDTO, DoctorInputDTO } from "../dtos/DoctorDTO";
import { Doctor } from "../entities/Doctor";
import { SpecialtyRepository } from "../repositories/SpecialtyRepository";
import { DoctorRepository } from "../repositories/DoctorRepository";
import { AppError } from "../utils/AppError";
import { buildPaginatedResult, PaginatedResult, PaginationParams } from "../utils/pagination";
import {
  assertUuid,
  isNonEmptyString,
  isUuid,
  isValidEmail,
  optionalString,
  RequestBody,
  throwIfErrors,
} from "../utils/validation";


const CRM_REGEX = /^\d{4,10}(-[A-Z]{2})?$/;

export class DoctorService {
  private repository: DoctorRepository;
  private specialtyRepository: SpecialtyRepository;

  constructor() {
    this.repository = new DoctorRepository();
    this.specialtyRepository = new SpecialtyRepository();
  }

  async list(filters: DoctorFiltersDTO, pagination: PaginationParams): Promise<PaginatedResult<Doctor>> {
    if (filters.specialtyId) assertUuid(filters.specialtyId, "specialtyId");

    const [data, total] = await this.repository.findPaginated(filters, pagination);
    return buildPaginatedResult(data, total, pagination);
  }

  async getById(id: string): Promise<Doctor> {
    assertUuid(id);
    const doctor = await this.repository.findById(id);
    if (!doctor) {
      throw new AppError("Medico nao encontrado.", 404);
    }
    return doctor;
  }

  async create(body: RequestBody): Promise<Doctor> {
    const data = this.validate(body);
    await this.ensureSpecialtyExists(data.specialtyId);
    await this.ensureCrmAvailable(data.crm);

    const doctor = await this.repository.save(this.repository.create(data));
    return this.getById(doctor.id);
  }

  async update(id: string, body: RequestBody): Promise<Doctor> {
    const doctor = await this.getById(id);
    const data = this.validate(body);
    await this.ensureSpecialtyExists(data.specialtyId);
    await this.ensureCrmAvailable(data.crm, id);

    doctor.name = data.name;
    doctor.crm = data.crm;
    doctor.email = data.email;
    doctor.phone = data.phone ?? null;
    doctor.specialtyId = data.specialtyId;
    delete (doctor as Partial<Doctor>).specialty;

    await this.repository.save(doctor);
    return this.getById(id);
  }

  async remove(id: string): Promise<void> {
    const doctor = await this.getById(id);

    if ((await this.repository.countAppointments(id)) > 0) {
      throw new AppError("Nao e possivel remover: o medico possui consultas registradas.", 409);
    }

    await this.repository.remove(doctor);
  }

  private async ensureSpecialtyExists(specialtyId: string): Promise<void> {
    if (!(await this.specialtyRepository.findById(specialtyId))) {
      throw new AppError("Especialidade informada nao existe.", 404);
    }
  }

  private async ensureCrmAvailable(crm: string, ignoreId?: string): Promise<void> {
    if (await this.repository.existsByCrm(crm, ignoreId)) {
      throw new AppError("Ja existe um medico cadastrado com este CRM.", 409);
    }
  }

  private validate(body: RequestBody): DoctorInputDTO {
    const errors: string[] = [];
    const crm = typeof body.crm === "string" ? body.crm.trim().toUpperCase() : "";

    if (!isNonEmptyString(body.name, 3)) errors.push("'name' e obrigatorio (minimo 3 caracteres).");
    if (!CRM_REGEX.test(crm)) errors.push("'crm' e obrigatorio no formato 123456 ou 123456-UF.");
    if (!isValidEmail(body.email)) errors.push("'email' e obrigatorio e deve ser valido.");
    if (body.phone !== undefined && body.phone !== null && typeof body.phone !== "string") {
      errors.push("'phone' deve ser um texto.");
    }
    if (!isUuid(body.specialtyId)) errors.push("'specialtyId' e obrigatorio e deve ser um UUID.");
    throwIfErrors(errors);

    return {
      name: String(body.name).trim(),
      crm,
      email: String(body.email).trim().toLowerCase(),
      phone: optionalString(body.phone),
      specialtyId: String(body.specialtyId),
    };
  }
}