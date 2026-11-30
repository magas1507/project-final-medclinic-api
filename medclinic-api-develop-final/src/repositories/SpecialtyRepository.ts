import { FindOptionsWhere, ILike, Not, Repository } from "typeorm";

import { AppDataSource } from "../database/data-source";
import { SpecialtyFiltersDTO } from "../dtos/SpecialtyDTO";
import { Specialty } from "../entities/Specialty";
import { Doctor } from "../entities/Doctor";
import { PaginationParams } from "../utils/pagination";

export class SpecialtyRepository {
  private repository: Repository<Specialty>;
  private doctorRepository: Repository<Doctor>;

  constructor() {
    this.repository = AppDataSource.getRepository(Specialty);
    this.doctorRepository = AppDataSource.getRepository(Doctor);
  }


  async findPaginated(
    filters: SpecialtyFiltersDTO,
    pagination: PaginationParams
  ): Promise<[Specialty[], number]> {
    const where: FindOptionsWhere<Specialty> = {};
    if (filters.name) where.name = ILike(`%${filters.name}%`);


    return this.repository.findAndCount({
      where,
      order: { name: "ASC" },
      skip: pagination.skip,
      take: pagination.limit,
    });
  }

  async findById(id: string): Promise<Specialty | null> {
    return this.repository.findOne({ where: { id } });
  }


  async existsByName(name: string, ignoreId?: string): Promise<boolean> {
    return this.repository.exists({
      where: { name: ILike(name), ...(ignoreId ? { id: Not(ignoreId) } : {}) },
    });
  }

  async countDoctors(specialtyId: string): Promise<number> {
    return this.doctorRepository.count({ where: { specialtyId } });
  }

  async save(specialty: Specialty): Promise<Specialty> {
    return this.repository.save(specialty);
  }

  create(data: Partial<Specialty>): Specialty {
    return this.repository.create(data);
  }

  async remove(specialty: Specialty): Promise<void> {
    await this.repository.remove(specialty);
  }
}