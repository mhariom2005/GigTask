import { AppError } from './AppError';

interface FirebaseLikeError {
  code?: unknown;
  message?: unknown;
}

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'Invalid email or password. Please check your credentials and try again.',
  'auth/wrong-password': 'Incorrect password. Please try again.',
  'auth/user-not-found': 'No account found with this email address. Please sign up first.',
  'auth/invalid-email': 'Please enter a valid email address.',
  'auth/email-already-in-use': 'An account already exists with this email address.',
  'auth/weak-password': 'Password is too weak. Use at least 6 characters.',
  'auth/user-disabled': 'This account has been disabled. Contact support for help.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'Network error. Check your internet connection and try again.',
  'auth/operation-not-allowed': 'Email/password sign-in is not enabled in your Firebase project.',
  'auth/missing-password': 'Please enter your password.',
  'auth/missing-email': 'Please enter your email address.',
};

export function extractFirebaseErrorCode(error: unknown): string | null {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = (error as FirebaseLikeError).code;
    return typeof code === 'string' ? code : null;
  }
  return null;
}

export function mapAuthError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }

  const code = extractFirebaseErrorCode(error);
  if (code && code in AUTH_ERROR_MESSAGES) {
    const isNetwork = code === 'auth/network-request-failed';
    return new AppError(
      AUTH_ERROR_MESSAGES[code],
      isNetwork ? 'NETWORK_ERROR' : 'AUTH_ERROR',
      error
    );
  }

  if (error instanceof Error && error.message.includes('Firebase is not configured')) {
    return new AppError(error.message, 'CONFIG_ERROR', error);
  }

  return new AppError(
    'Authentication failed. Please check your credentials and try again.',
    'AUTH_ERROR',
    error
  );
}
