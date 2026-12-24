import { User } from '../../entities/User';
import { AuthRepository } from '../../repositories/AuthRepository';

export class ObserveAuthStateUseCase {
  constructor(private readonly authRepository: AuthRepository) {}

  execute(onChange: (user: User | null) => void): () => void {
    return this.authRepository.observeAuthState(onChange);
  }
}
