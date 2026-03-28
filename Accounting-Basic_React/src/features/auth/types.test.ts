import { describe, it, expect } from 'vitest';

import { LoginSchema, LoginResponseSchema } from './types';

// DD Test: UT-13 (validates required username and password)
describe('LoginSchema (form validation)', () => {
  it('accepts valid credentials', () => {
    expect(LoginSchema.parse({ username: 'admin', password: 'pass123' })).toEqual({
      username: 'admin', password: 'pass123',
    });
  });

  it('rejects empty username', () => {
    expect(LoginSchema.safeParse({ username: '', password: 'pass' }).success).toBe(false);
  });

  it('rejects empty password', () => {
    expect(LoginSchema.safeParse({ username: 'admin', password: '' }).success).toBe(false);
  });
});

describe('LoginResponseSchema', () => {
  it('accepts valid login response', () => {
    const data = {
      user: {
        id: 1, username: 'admin', role: 'admin' as const, isActive: true,
        createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
      },
      accessToken: 'mock-token',
    };
    expect(LoginResponseSchema.parse(data)).toEqual(data);
  });

  it('rejects response without accessToken', () => {
    const data = {
      user: {
        id: 1, username: 'admin', role: 'admin' as const, isActive: true,
        createdAt: '', updatedAt: '',
      },
    };
    expect(() => LoginResponseSchema.parse(data)).toThrow();
  });
});
