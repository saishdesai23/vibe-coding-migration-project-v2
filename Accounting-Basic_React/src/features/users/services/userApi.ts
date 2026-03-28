import { api } from '@/lib/api/client';

import { UserSchema, UserListSchema } from '../types';

import type { User, CreateUserRequest, UpdateUserRequest } from '../types';

// Covers READ-L5 OP-06 + new operations for SCR-06, SCR-07
export const userApi = {
  // List users (admin only)
  list: async (): Promise<User[]> => {
    const data = await api.get('/users');
    return UserListSchema.parse(data);
  },

  // Get user by ID
  getById: async (id: number): Promise<User> => {
    const data = await api.get(`/users/${id}`);
    return UserSchema.parse(data);
  },

  // OP-06: Create user
  create: async (input: CreateUserRequest): Promise<User> => {
    const data = await api.post('/users', input);
    return UserSchema.parse(data);
  },

  // Update user (completing SCR-06)
  update: async (id: number, input: UpdateUserRequest): Promise<User> => {
    const data = await api.patch(`/users/${id}`, input);
    return UserSchema.parse(data);
  },

  // Delete user (completing SCR-07)
  delete: async (id: number): Promise<void> => {
    await api.delete(`/users/${id}`);
  },
};
