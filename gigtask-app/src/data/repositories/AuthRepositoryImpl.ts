import { User } from '@domain/entities/User';
import { AuthRepository } from '@domain/repositories/AuthRepository';

import { FirebaseAuthDataSource } from '../datasources/remote/FirebaseAuthDataSource';

export class AuthRepositoryImpl implements AuthRepository {
  constructor(private readonly authDataSource: FirebaseAuthDataSource) {}

  login(email: string, password: string): Promise<User> {
    return this.authDataSource.login(email, password);
  }

  register(email: string, password: string): Promise<User> {
    return this.authDataSource.register(email, password);
  }

  logout(): Promise<void> {
    return this.authDataSource.logout();
  }

  getCurrentUser(): User | null {
    return this.authDataSource.getCurrentUser();
  }

  observeAuthState(onChange: (user: User | null) => void): () => void {
    return this.authDataSource.observeAuthState(onChange);
  }
}
