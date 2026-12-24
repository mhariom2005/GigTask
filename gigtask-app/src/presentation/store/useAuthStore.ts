import {
  loginUseCase,
  logoutUseCase,
  observeAuthStateUseCase,
  registerUseCase,
} from '@core/di/container';
import { toAppError } from '@core/errors/AppError';
import { User } from '@domain/entities/User';
import { create } from 'zustand';

interface AuthState {
  user: User | null;
  isInitializing: boolean;
  isSubmitting: boolean;
  error: string | null;
  initialize: () => () => void;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isInitializing: true,
  isSubmitting: false,
  error: null,

  initialize: () => {
    const unsubscribe = observeAuthStateUseCase.execute((user) => {
      set({ user, isInitializing: false });
    });
    return unsubscribe;
  },

  login: async (email, password) => {
    set({ isSubmitting: true, error: null });
    try {
      const user = await loginUseCase.execute(email, password);
      set({ user, isSubmitting: false, error: null });
      return true;
    } catch (error) {
      set({
        isSubmitting: false,
        error: toAppError(error, 'Unable to log in. Please try again.').message,
      });
      return false;
    }
  },

  register: async (email, password) => {
    set({ isSubmitting: true, error: null });
    try {
      const user = await registerUseCase.execute(email, password);
      set({ user, isSubmitting: false, error: null });
      return true;
    } catch (error) {
      set({
        isSubmitting: false,
        error: toAppError(error, 'Unable to create account. Please try again.').message,
      });
      return false;
    }
  },

  logout: async () => {
    set({ isSubmitting: true, error: null });
    try {
      await logoutUseCase.execute();
      set({ user: null, isSubmitting: false, error: null });
    } catch (error) {
      set({
        isSubmitting: false,
        error: toAppError(error, 'Unable to log out. Please try again.').message,
      });
    }
  },

  clearError: () => set({ error: null }),
}));
