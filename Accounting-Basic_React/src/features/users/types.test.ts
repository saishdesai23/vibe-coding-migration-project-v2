import { describe, it, expect } from 'vitest';

import { UserFormSchema, UserSchema, UserListSchema } from './types';

describe('UserSchema (API response)', () => {
  it('accepts valid user data', () => {
    const data = {
      id: 1, username: 'admin', role: 'admin' as const, isActive: true,
      createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
    };
    expect(UserSchema.parse(data)).toEqual(data);
  });

  it('accepts optional lastLoginAt', () => {
    const data = {
      id: 1, username: 'admin', role: 'admin' as const, isActive: true,
      lastLoginAt: '2024-01-01T00:00:00Z',
      createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
    };
    expect(UserSchema.parse(data)).toEqual(data);
  });
});

describe('UserListSchema', () => {
  it('accepts array of users', () => {
    const data = [
      { id: 1, username: 'admin', role: 'admin' as const, isActive: true, createdAt: '', updatedAt: '' },
    ];
    expect(UserListSchema.parse(data)).toEqual(data);
  });
});

// INVARIANT-11, INVARIANT-12
describe('UserFormSchema (form validation)', () => {
  const validData = {
    username: 'newuser', password: 'SecurePass1', confirmPassword: 'SecurePass1', role: 'editor' as const,
  };

  it('accepts valid form data', () => {
    expect(UserFormSchema.parse(validData)).toEqual(validData);
  });

  it('rejects username shorter than 3 characters', () => {
    const result = UserFormSchema.safeParse({ ...validData, username: 'ab' });
    expect(result.success).toBe(false);
  });

  it('rejects password shorter than 8 characters', () => {
    const result = UserFormSchema.safeParse({ ...validData, password: 'short', confirmPassword: 'short' });
    expect(result.success).toBe(false);
  });

  it('rejects mismatched passwords', () => {
    const result = UserFormSchema.safeParse({ ...validData, confirmPassword: 'different' });
    expect(result.success).toBe(false);
    if (!result.success) {
      const paths = result.error.issues.map((i) => i.path.join('.'));
      expect(paths).toContain('confirmPassword');
    }
  });

  it('rejects invalid role', () => {
    const result = UserFormSchema.safeParse({ ...validData, role: 'superadmin' });
    expect(result.success).toBe(false);
  });
});
