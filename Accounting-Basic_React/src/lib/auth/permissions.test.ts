import { describe, it, expect } from 'vitest';

import { hasPermission } from './permissions';

import type { Permission } from './permissions';

describe('hasPermission', () => {
  describe('admin role', () => {
    it('has all permissions', () => {
      const adminPermissions: Permission[] = [
        'inventory:read', 'inventory:create', 'inventory:update', 'inventory:delete',
        'suppliers:read', 'suppliers:create', 'suppliers:update', 'suppliers:delete',
        'company:read', 'company:update',
        'users:read', 'users:create', 'users:update', 'users:delete',
      ];
      for (const perm of adminPermissions) {
        expect(hasPermission('admin', perm)).toBe(true);
      }
    });
  });

  describe('editor role', () => {
    it('can read and create/update inventory and suppliers', () => {
      expect(hasPermission('editor', 'inventory:read')).toBe(true);
      expect(hasPermission('editor', 'inventory:create')).toBe(true);
      expect(hasPermission('editor', 'inventory:update')).toBe(true);
      expect(hasPermission('editor', 'suppliers:read')).toBe(true);
      expect(hasPermission('editor', 'suppliers:create')).toBe(true);
      expect(hasPermission('editor', 'suppliers:update')).toBe(true);
      expect(hasPermission('editor', 'company:read')).toBe(true);
    });

    it('cannot delete inventory or suppliers', () => {
      expect(hasPermission('editor', 'inventory:delete')).toBe(false);
      expect(hasPermission('editor', 'suppliers:delete')).toBe(false);
    });

    it('cannot manage users', () => {
      expect(hasPermission('editor', 'users:read')).toBe(false);
      expect(hasPermission('editor', 'users:create')).toBe(false);
      expect(hasPermission('editor', 'users:delete')).toBe(false);
    });

    it('cannot update company', () => {
      expect(hasPermission('editor', 'company:update')).toBe(false);
    });
  });

  describe('viewer role', () => {
    it('can only read inventory, suppliers, and company', () => {
      expect(hasPermission('viewer', 'inventory:read')).toBe(true);
      expect(hasPermission('viewer', 'suppliers:read')).toBe(true);
      expect(hasPermission('viewer', 'company:read')).toBe(true);
    });

    it('cannot create, update, or delete anything', () => {
      expect(hasPermission('viewer', 'inventory:create')).toBe(false);
      expect(hasPermission('viewer', 'inventory:update')).toBe(false);
      expect(hasPermission('viewer', 'inventory:delete')).toBe(false);
      expect(hasPermission('viewer', 'suppliers:create')).toBe(false);
      expect(hasPermission('viewer', 'users:read')).toBe(false);
    });
  });
});
