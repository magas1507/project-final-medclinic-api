import { logger } from "../config/logger";
import { toUserResponseDTO, UserResponseDTO } from "../dtos/UserResponseDTO";
import { UserRepository } from "../repositories/UserRepository";
import { AppError } from "../utils/AppError";
import { comparePassword } from "../utils/hash";
import { generateToken } from "../utils/jwt";
import { isNonEmptyString, RequestBody } from "../utils/validation";

export interface LoginResult {
  token: string;
  user: UserResponseDTO;
}

export class AuthService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async login(body: RequestBody): Promise<LoginResult> {
    if (!isNonEmptyString(body.email) || !isNonEmptyString(body.password)) {
      throw new AppError("Informe e-mail e senha.", 400);
    }

    const normalizedEmail = body.email.trim().toLowerCase();
    const user = await this.userRepository.findByEmail(normalizedEmail);

    // Mesma mensagem para "e-mail não existe" e "senha errada":
    // assim um atacante não descobre quais e-mails estão cadastrados.
    if (!user || !(await comparePassword(body.password, user.password))) {
      // Logamos o e-mail tentado, NUNCA a senha.
      logger.warn("Falha de login", { email: normalizedEmail });
      throw new AppError("Credenciais invalidas.", 401);
    }

    const token = generateToken({ sub: user.id, role: user.role });
    logger.info("Login realizado com sucesso", { userId: user.id, role: user.role });

    return { token, user: toUserResponseDTO(user) };
  }
}