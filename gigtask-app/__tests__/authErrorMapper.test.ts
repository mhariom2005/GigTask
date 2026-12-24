import { AppError } from '@core/errors/AppError';
import { mapAuthError } from '@core/errors/authErrorMapper';

describe('mapAuthError', () => {
  it('maps auth/invalid-credential to a friendly credential message', () => {
    const result = mapAuthError({ code: 'auth/invalid-credential' });
    expect(result).toBeInstanceOf(AppError);
    expect(result.code).toBe('AUTH_ERROR');
    expect(result.message).toMatch(/invalid email or password/i);
  });

  it('maps auth/email-already-in-use clearly', () => {
    const result = mapAuthError({ code: 'auth/email-already-in-use' });
    expect(result.code).toBe('AUTH_ERROR');
    expect(result.message).toMatch(/already exists/i);
  });

  it('maps auth/network-request-failed to NETWORK_ERROR', () => {
    const result = mapAuthError({ code: 'auth/network-request-failed' });
    expect(result.code).toBe('NETWORK_ERROR');
    expect(result.message).toMatch(/internet connection/i);
  });

  it('returns existing AppError unchanged', () => {
    const existing = new AppError('Custom error', 'VALIDATION_ERROR');
    expect(mapAuthError(existing)).toBe(existing);
  });

  it('maps unknown error objects safely', () => {
    const result = mapAuthError({ unexpected: true });
    expect(result).toBeInstanceOf(AppError);
    expect(result.code).toBe('AUTH_ERROR');
  });
});
