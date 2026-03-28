import { describe, it, expect } from 'vitest';

import { SupplierFormSchema, SupplierSchema } from './types';

describe('SupplierSchema (API response)', () => {
  it('accepts valid supplier data', () => {
    const data = {
      id: '1', registration: 'REG-001', companyName: 'Acme',
      companyAddress: '123 Main', companyTelephone: '555-0100',
      cashFlow: 50000, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
    };
    expect(SupplierSchema.parse(data)).toEqual(data);
  });
});

// DD Test: UT-8 (validates required fields), INVARIANT-4, INVARIANT-5
describe('SupplierFormSchema (form validation)', () => {
  const validData = {
    companyName: 'Acme Corp', registration: 'ACM-001',
    companyAddress: '123 Main St', companyTelephone: '555-0100', cashFlow: 50000,
  };

  it('accepts valid form data', () => {
    expect(SupplierFormSchema.parse(validData)).toEqual(validData);
  });

  it('rejects empty company name', () => {
    expect(SupplierFormSchema.safeParse({ ...validData, companyName: '' }).success).toBe(false);
  });

  it('rejects empty registration', () => {
    expect(SupplierFormSchema.safeParse({ ...validData, registration: '' }).success).toBe(false);
  });

  it('rejects empty address', () => {
    expect(SupplierFormSchema.safeParse({ ...validData, companyAddress: '' }).success).toBe(false);
  });

  it('rejects empty telephone', () => {
    expect(SupplierFormSchema.safeParse({ ...validData, companyTelephone: '' }).success).toBe(false);
  });

  it('rejects negative cash flow', () => {
    const result = SupplierFormSchema.safeParse({ ...validData, cashFlow: -100 });
    expect(result.success).toBe(false);
  });

  it('accepts zero cash flow', () => {
    expect(SupplierFormSchema.safeParse({ ...validData, cashFlow: 0 }).success).toBe(true);
  });
});
