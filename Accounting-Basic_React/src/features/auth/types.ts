import { z } from 'zod';

export const LoginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormValues = z.infer<typeof LoginSchema>;

export const LoginResponseSchema = z.object({
  user: z.object({
    id: z.number(),
    username: z.string(),
    role: z.enum(['admin', 'editor', 'viewer']),
    isActive: z.boolean(),
    lastLoginAt: z.string().optional(),
    createdAt: z.string(),
    updatedAt: z.string(),
  }),
  accessToken: z.string(),
});

export const RefreshResponseSchema = z.object({
  accessToken: z.string(),
});

export type { LoginRequest, LoginResponse, User } from '@/types/api';
