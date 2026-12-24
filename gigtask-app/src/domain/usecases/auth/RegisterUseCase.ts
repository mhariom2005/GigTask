import { User } from '../../entities/User';
import { AuthRepository } from '../../repositories/AuthRepository';

export class RegisterUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(email: string, password: string): Promise<User> {
    return this.authRepository.register(email.trim(), password);
  }
}
