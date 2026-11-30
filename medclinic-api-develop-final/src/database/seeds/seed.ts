import "reflect-metadata";

import { logger } from "../../config/logger";
import { Specialty } from "../../entities/Specialty";
import { User, UserRole } from "../../entities/User";
import { hashPassword } from "../../utils/hash";
import { AppDataSource } from "../data-source";

const ADMIN_NAME = process.env.SEED_ADMIN_NAME ?? "Administrador";
const ADMIN_EMAIL = (process.env.SEED_ADMIN_EMAIL ?? "admin@medclinic.com").toLowerCase();
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "Admin@123";

const INITIAL_SPECIALTIES: Array<Pick<Specialty, "name" | "description">> = [
  { name: "Cardiologia", description: "Diagnostico e tratamento de doencas do coracao." },
  { name: "Dermatologia", description: "Cuidados com a pele, cabelos e unhas." },
  { name: "Pediatria", description: "Atendimento a criancas e adolescentes." },
];

async function seedAdmin(): Promise<void> {
  const userRepository = AppDataSource.getRepository(User);

  const exists = await userRepository.exists({ where: { email: ADMIN_EMAIL } });
  if (exists) {
    logger.info("Seed: administrador ja existe, nada a fazer", { email: ADMIN_EMAIL });
    return;
  }

  const admin = userRepository.create({
    name: ADMIN_NAME,
    email: ADMIN_EMAIL,
    password: await hashPassword(ADMIN_PASSWORD),
    role: UserRole.ADMIN,
  });
  await userRepository.save(admin);

  logger.info("Seed: administrador criado", { email: ADMIN_EMAIL });
}

async function seedSpecialties(): Promise<void> {
  const repository = AppDataSource.getRepository(Specialty);

  for (const item of INITIAL_SPECIALTIES) {
    const exists = await repository.exists({ where: { name: item.name } });
    if (!exists) {
      await repository.save(repository.create(item));
      logger.info("Seed: especialidade criada", { name: item.name });
    }
  }
}

async function runSeed(): Promise<void> {
  await AppDataSource.initialize();
  try {
    await seedAdmin();
    await seedSpecialties();
    logger.info("Seed finalizado com sucesso.");
  } finally {
    await AppDataSource.destroy();
  }
}

runSeed().catch((error: unknown) => {
  logger.error("Falha ao executar o seed", {
    error: error instanceof Error ? error.message : String(error),
  });
  process.exit(1);
});