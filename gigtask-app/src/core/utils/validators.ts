export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'Email is required.';
  }
  if (!EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  return null;
}

export function validateLoginInput(email: string, password: string): ValidationResult {
  const errors: Record<string, string> = {};

  const emailError = validateEmail(email);
  if (emailError) {
    errors.email = emailError;
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateRegisterInput(
  email: string,
  password: string,
  confirmPassword: string
): ValidationResult {
  const errors: Record<string, string> = {};

  const emailError = validateEmail(email);
  if (emailError) {
    errors.email = emailError;
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  }

  if (!confirmPassword) {
    errors.confirmPassword = 'Please confirm your password.';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export interface TaskFormInput {
  title: string;
  description: string;
  dueDate: string;
  priority: string;
}

const VALID_PRIORITIES = new Set(['low', 'medium', 'high']);

export function validateTaskInput(input: TaskFormInput): ValidationResult {
  const errors: Record<string, string> = {};
  const trimmedTitle = input.title.trim();

  if (!trimmedTitle) {
    errors.title = 'Task title is required.';
  } else if (trimmedTitle.length < 2) {
    errors.title = 'Title must be at least 2 characters.';
  } else if (trimmedTitle.length > 100) {
    errors.title = 'Title must be under 100 characters.';
  }

  if (input.description.trim().length > 500) {
    errors.description = 'Description must be under 500 characters.';
  }

  if (!input.dueDate || Number.isNaN(new Date(input.dueDate).getTime())) {
    errors.dueDate = 'Please select a valid due date.';
  }

  if (!VALID_PRIORITIES.has(input.priority)) {
    errors.priority = 'Please select a priority level.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
