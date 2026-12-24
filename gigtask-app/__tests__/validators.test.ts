import {
  validateLoginInput,
  validateRegisterInput,
  validateTaskInput,
} from '@core/utils/validators';

describe('validators', () => {
  describe('validateLoginInput', () => {
    it('passes with valid email and password', () => {
      const result = validateLoginInput('worker@example.com', 'secret123');
      expect(result.isValid).toBe(true);
      expect(result.errors).toEqual({});
    });

    it('rejects malformed email and empty password', () => {
      const result = validateLoginInput('not-an-email', '');
      expect(result.isValid).toBe(false);
      expect(result.errors.email).toBeDefined();
      expect(result.errors.password).toBeDefined();
    });
  });

  describe('validateRegisterInput', () => {
    it('rejects short passwords and mismatched confirmation', () => {
      const result = validateRegisterInput('worker@example.com', '123', '456');
      expect(result.isValid).toBe(false);
      expect(result.errors.password).toMatch(/at least 6/i);
      expect(result.errors.confirmPassword).toMatch(/do not match/i);
    });

    it('accepts valid registration input', () => {
      const result = validateRegisterInput('worker@example.com', 'secure123', 'secure123');
      expect(result.isValid).toBe(true);
    });
  });

  describe('validateTaskInput', () => {
    it('accepts valid task input', () => {
      const result = validateTaskInput({
        title: 'Complete shift',
        description: 'North zone 6pm - 10pm',
        dueDate: '2026-12-24T23:59:59.000Z',
        priority: 'medium',
      });
      expect(result.isValid).toBe(true);
    });

    it('rejects blank title, invalid date, and invalid priority', () => {
      const result = validateTaskInput({
        title: '  ',
        description: '',
        dueDate: 'not-a-date',
        priority: 'critical',
      });
      expect(result.isValid).toBe(false);
      expect(result.errors.title).toBeDefined();
      expect(result.errors.dueDate).toBeDefined();
      expect(result.errors.priority).toBeDefined();
    });
  });
});
