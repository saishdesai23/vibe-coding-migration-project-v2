import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';

import { server } from '@/test/mocks/server';
import { supplierApi } from './supplierApi';

// DD: OP-04, OP-11, OP-12, OP-13, OP-14
describe('supplierApi', () => {
  describe('list', () => {
    it('returns paginated suppliers', async () => {
      const result = await supplierApi.list();
      expect(result.data).toHaveLength(2);
      expect(result.data[0]?.companyName).toBe('Supplier Co');
    });
  });

  describe('getById', () => {
    it('returns supplier by ID', async () => {
      const result = await supplierApi.getById('1');
      expect(result.id).toBe('1');
      expect(result.companyName).toBe('Supplier Co');
    });
  });

  describe('create', () => {
    it('creates and returns new supplier', async () => {
      const input = {
        companyName: 'New Co', registration: 'NEW-001',
        companyAddress: '789 Pine St', companyTelephone: '555-0300', cashFlow: 10000,
      };
      const result = await supplierApi.create(input);
      expect(result.id).toBe('3');
      expect(result.companyName).toBe('New Co');
    });
  });

  describe('update', () => {
    it('updates and returns supplier', async () => {
      const result = await supplierApi.update('1', { companyName: 'Updated Co' });
      expect(result.id).toBe('1');
    });
  });

  describe('delete', () => {
    it('deletes supplier without error', async () => {
      await expect(supplierApi.delete('1')).resolves.toBeUndefined();
    });
  });
});
