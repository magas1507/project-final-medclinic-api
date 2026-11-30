import { FindOptionsWhere, ILike, Not, Repository } from "typeorm";

import { AppDataSource } from "../database/data-source";
import { PacienteFiltersDTO } from "../dtos/PacienteDTO";
import { Consulta } from "../entities/Consulta";
import { Paciente } from "../entities/Paciente";
import { PaginationParams } from "../utils/pagination";

export class PacienteRepository {
  private repository: Repository<Paciente>;
  private consultaRepository: Repository<Consulta>;

  constructor() {
    this.repository = AppDataSource.getRepository(Paciente);
    this.consultaRepository = AppDataSource.getRepository(Consulta);
  }

  async findPaginated(
    filters: PacienteFiltersDTO,
    pagination: PaginationParams
  ): Promise<[Paciente[], number]> {
    const where: FindOptionsWhere<Paciente> = {};
    if (filters.nome) where.nome = ILike(`%${filters.nome}%`);
    if (filters.cpf) where.cpf = filters.cpf;

    return this.repository.findAndCount({
      where,
      order: { nome: "ASC" },
      skip: pagination.skip,
      take: pagination.limit,
    });
  }

  async findById(id: string): Promise<Paciente | null> {
    return this.repository.findOne({ where: { id } });
  }

  async existsByCpf(cpf: string, ignoreId?: string): Promise<boolean> {
    return this.repository.exists({
      where: { cpf, ...(ignoreId ? { id: Not(ignoreId) } : {}) },
    });
  }

  async countConsultas(pacienteId: string): Promise<number> {
    return this.consultaRepository.count({ where: { pacienteId } });
  }

  create(data: Partial<Paciente>): Paciente {
    return this.repository.create(data);
  }

  async save(paciente: Paciente): Promise<Paciente> {
    return this.repository.save(paciente);
  }

  async remove(paciente: Paciente): Promise<void> {
    await this.repository.remove(paciente);
  }
}
