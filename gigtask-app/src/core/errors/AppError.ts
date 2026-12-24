export type AppErrorCode =
  | 'AUTH_ERROR'
  | 'NETWORK_ERROR'
  | 'VALIDATION_ERROR'
  | 'CONFIG_ERROR'
  | 'STORAGE_ERROR'
  | 'NOT_FOUND'
  | 'UNKNOWN_ERROR';

export class AppError extends Error {
  public readonly code: AppErrorCode;
  public readonly originalError?: unknown;

  constructor(message: string, code: AppErrorCode = 'UNKNOWN_ERROR', originalError?: unknown) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.originalError = originalError;
    Object.setPrototypeOf(this, AppError.prototype);
  }
}

export function toAppError(error: unknown, fallbackMessage = 'Something went wrong.'): AppError {
  if (error instanceof AppError) {
    return error;
  }

  if (error instanceof Error) {
    return new AppError(error.message || fallbackMessage, 'UNKNOWN_ERROR', error);
  }

  return new AppError(fallbackMessage, 'UNKNOWN_ERROR', error);
}
