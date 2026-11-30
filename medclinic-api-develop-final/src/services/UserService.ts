import { logger } from "../config/logger";
import { toUserResponseDTO, UserResponseDTO } from "../dtos/UserResponseDTO";
import { UserRole } from "../entities/User";
import { UserRepository } from "../repositories/UserRepository";
import { AppError } from "../utils/AppError";
import { hashPassword } from "../utils/hash";
import { isNonEmptyString, isValidEmail, RequestBody, throwIfErrors } from "../utils/validation";
import { CreateUserDTO } from "../dtos/CreateUserDTO";

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async register(body: RequestBody): Promise<UserResponseDTO> {
    const data = this.validateRegistrationInput(body);

    if (await this.userRepository.existsByEmail(data.email)) {
      throw new AppError("Este e-mail ja esta cadastrado.", 409);
    }

    const user = await this.userRepository.create({
      name: data.name,
      email: data.email,
      password: await hashPassword(data.password), // nunca salvamos a senha pura
      role: UserRole.ATTENDANT,
    });

    logger.info("Usuario cadastrado", { userId: user.id, role: user.role });
    return toUserResponseDTO(user);
  }

  async getById(id: string): Promise<UserResponseDTO> {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new AppError("Usuario nao encontrado.", 404);
    }
    return toUserResponseDTO(user);
  }

  private validateRegistrationInput(body: RequestBody): CreateUserDTO {
    const errors: string[] = [];

    if (!isNonEmptyString(body.name, 2)) {
      errors.push("O campo 'name' e obrigatorio e deve ter ao menos 2 caracteres.");
    }
    if (!isValidEmail(body.email)) {
      errors.push("Informe um e-mail em um formato valido.");
    }
    if (typeof body.password !== "string" || body.password.length < 6) {
      errors.push("O campo 'password' e obrigatorio e deve ter ao menos 6 caracteres.");
    }
    throwIfErrors(errors);

    return {
      name: String(body.name).trim(),
      email: String(body.email).trim().toLowerCase(),
      password: String(body.password),
    };
  }
}