import { describe, it, expect } from 'vitest';
import { http, HttpResponse } from 'msw';

import { server } from '@/test/mocks/server';
import { companyApi } from './companyApi';

// DD: OP-02, OP-05
describe('companyApi', () => {
  describe('get', () => {
    it('returns company data', async () => {
      const result = await companyApi.get();
      expect(result).not.toBeNull();
      expect(result?.companyName).toBe('Acme Corp');
    });

    it('returns null on error', async () => {
      server.use(
        http.get('/api/company', () => {
          return HttpResponse.json({ code: 'NOT_FOUND', message: 'Not found' }, { status: 404 });
        }),
      );
      const result = await companyApi.get();
      expect(result).toBeNull();
    });
  });

  describe('save', () => {
    it('saves and returns company data', async () => {
      const input = {
        companyName: 'Test Corp', companyRegistration: 'REG-001',
        companyAddress: '123 Main', companyTelephone: '555-0100',
        taxRate: 6, currency: 'RM' as const,
      };
      const result = await companyApi.save(input);
      expect(result.companyName).toBe('Test Corp');
    });
  });
});
