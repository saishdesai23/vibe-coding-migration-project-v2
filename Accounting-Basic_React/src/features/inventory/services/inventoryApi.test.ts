import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';

import { server } from '@/test/mocks/server';
import { createMockInventoryItem } from '@/test/mocks/factories';
import { inventoryApi } from './inventoryApi';

// DD: OP-03, OP-07, OP-08, OP-09, OP-10
describe('inventoryApi', () => {
  describe('list', () => {
    it('returns paginated inventory items', async () => {
      const result = await inventoryApi.list();
      expect(result.data).toHaveLength(2);
      expect(result.data[0]?.code).toBe('INV-001');
      expect(result.total).toBe(2);
    });

    it('passes search params', async () => {
      server.use(
        http.get('/api/inventory', ({ request }) => {
          const url = new URL(request.url);
          expect(url.searchParams.get('q')).toBe('WID');
          return HttpResponse.json({ data: [], total: 0, page: 1, pageSize: 20, totalPages: 0 });
        }),
      );
      await inventoryApi.list({ q: 'WID' });
    });
  });

  describe('getById', () => {
    it('returns inventory item by ID', async () => {
      const result = await inventoryApi.getById('1');
      expect(result.id).toBe('1');
      expect(result.code).toBe('INV-001');
    });
  });

  describe('create', () => {
    it('creates and returns new inventory item', async () => {
      const input = {
        code: 'NEW-001', productName: 'New Widget', supplierId: '1',
        quantity: 50, unitPrice: 1000, unitTax: 100,
      };
      const result = await inventoryApi.create(input);
      expect(result.id).toBe('3');
      expect(result.code).toBe('NEW-001');
    });
  });

  describe('update', () => {
    it('updates and returns inventory item', async () => {
      const result = await inventoryApi.update('1', { productName: 'Updated Widget' });
      expect(result.id).toBe('1');
    });
  });

  describe('delete', () => {
    it('deletes inventory item without error', async () => {
      await expect(inventoryApi.delete('1')).resolves.toBeUndefined();
    });

    it('throws ApiError on 404', async () => {
      server.use(
        http.delete('/api/inventory/:id', () => {
          return HttpResponse.json({ code: 'NOT_FOUND', message: 'Not found' }, { status: 404 });
        }),
      );
      await expect(inventoryApi.delete('999')).rejects.toThrow();
    });
  });
});
