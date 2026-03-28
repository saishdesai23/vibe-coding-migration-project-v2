import { z } from 'zod';

export const UserSchema = z.object({
  id: z.number(),
  username: z.string(),
  role: z.enum(['admin', 'editor', 'viewer']),
  isActive: z.boolean(),
  lastLoginAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const UserListSchema = z.array(UserSchema);

/** UserFormSchema — enforces INVARIANT-11, INVARIANT-12 */
export const UserFormSchema = z
  .object({
    username: z.string().min(3, 'Username must be at least 3 characters'),
    password: z.string().min(8, 'Password must be at least 8 characters'), // TDD-D9 mitigation
    confirmPassword: z.string(),
    role: z.enum(['admin', 'editor', 'viewer']),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords must match',
    path: ['confirmPassword'],
  });

export type UserFormValues = z.infer<typeof UserFormSchema>;

export type { User, CreateUserRequest, UpdateUserRequest } from '@/types/api';
