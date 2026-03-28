import type { UserRole } from '@/types/common';

export type Permission =
  | 'inventory:read'
  | 'inventory:create'
  | 'inventory:update'
  | 'inventory:delete'
  | 'suppliers:read'
  | 'suppliers:create'
  | 'suppliers:update'
  | 'suppliers:delete'
  | 'company:read'
  | 'company:update'
  | 'users:read'
  | 'users:create'
  | 'users:update'
  | 'users:delete';

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  admin: [
    'inventory:read',
    'inventory:create',
    'inventory:update',
    'inventory:delete',
    'suppliers:read',
    'suppliers:create',
    'suppliers:update',
    'suppliers:delete',
    'company:read',
    'company:update',
    'users:read',
    'users:create',
    'users:update',
    'users:delete',
  ],
  editor: [
    'inventory:read',
    'inventory:create',
    'inventory:update',
    'suppliers:read',
    'suppliers:create',
    'suppliers:update',
    'company:read',
  ],
  viewer: ['inventory:read', 'suppliers:read', 'company:read'],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}
