import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';

import { server } from '@/test/mocks/server';
import { userApi } from './userApi';

// DD: OP-06 + SCR-06, SCR-07
describe('userApi', () => {
  describe('list', () => {
    it('returns array of users', async () => {
      const result = await userApi.list();
      expect(result).toHaveLength(2);
      expect(result[0]?.username).toBe('admin');
    });
  });

  describe('getById', () => {
    it('returns user by ID', async () => {
      const result = await userApi.getById(1);
      expect(result.id).toBe(1);
      expect(result.username).toBe('admin');
    });
  });

  describe('create', () => {
    it('creates and returns new user', async () => {
      const input = { username: 'newuser', password: 'SecurePass1', role: 'editor' as const };
      const result = await userApi.create(input);
      expect(result.id).toBe(3);
      expect(result.username).toBe('newuser');
    });
  });

  describe('update', () => {
    it('updates and returns user', async () => {
      const result = await userApi.update(1, { role: 'viewer' });
      expect(result.id).toBe(1);
    });
  });

  describe('delete', () => {
    it('deletes user without error', async () => {
      await expect(userApi.delete(1)).resolves.toBeUndefined();
    });
  });
});
