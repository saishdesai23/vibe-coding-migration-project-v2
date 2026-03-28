import { describe, it, expect } from 'vitest';

import { generateCompanyId, CompanyFormSchema, CompanySchema } from './types';

// DD Rule: RULE-3 — Generate Company Database Name
describe('generateCompanyId', () => {
  // DD Test: UT-10
  it('generates ID with SLite_ prefix and first word', () => {
    expect(generateCompanyId('Acme Corp')).toBe('SLite_Acme');
  });

  it('handles single-word name', () => {
    expect(generateCompanyId('Acme')).toBe('SLite_Acme');
  });

  it('returns empty string for empty input', () => {
    expect(generateCompanyId('')).toBe('');
  });

  it('trims whitespace', () => {
    expect(generateCompanyId('  Test Corp  ')).toBe('SLite_Test');
  });
});

describe('CompanySchema (API response validation)', () => {
  it('accepts valid company data', () => {
    const data = {
      id: '1',
      companyName: 'Test Corp',
      companyRegistration: 'REG-001',
      companyAddress: '123 Main St',
      companyTelephone: '555-0100',
      taxRate: 6,
      currency: 'RM' as const,
    };
    expect(CompanySchema.parse(data)).toEqual(data);
  });

  it('rejects invalid currency', () => {
    const data = {
      id: '1',
      companyName: 'Test',
      companyRegistration: 'REG',
      companyAddress: 'Addr',
      companyTelephone: '555',
      taxRate: 6,
      currency: 'EUR',
    };
    expect(() => CompanySchema.parse(data)).toThrow();
  });
});

describe('CompanyFormSchema (form validation)', () => {
  it('accepts valid form data', () => {
    const data = {
      companyName: 'Test Corp',
      companyRegistration: 'REG-001',
      companyAddress: '123 Main St',
      companyTelephone: '555-0100',
      taxRate: 6,
      currency: 'RM' as const,
    };
    expect(CompanyFormSchema.parse(data)).toEqual(data);
  });

  // DD Test: UT-11
  it('rejects tax rate above 100', () => {
    const data = {
      companyName: 'Test',
      companyRegistration: 'REG',
      companyAddress: 'Addr',
      companyTelephone: '555',
      taxRate: 150,
      currency: 'RM' as const,
    };
    const result = CompanyFormSchema.safeParse(data);
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('100');
    }
  });

  it('rejects empty company name', () => {
    const data = {
      companyName: '',
      companyRegistration: 'REG',
      companyAddress: 'Addr',
      companyTelephone: '555',
      taxRate: 6,
      currency: 'RM' as const,
    };
    const result = CompanyFormSchema.safeParse(data);
    expect(result.success).toBe(false);
  });

  // DD Test: UT-12
  it('only accepts RM and USD currencies', () => {
    const validRM = CompanyFormSchema.safeParse({
      companyName: 'Test',
      companyRegistration: 'REG',
      companyAddress: 'Addr',
      companyTelephone: '555',
      taxRate: 6,
      currency: 'RM',
    });
    const validUSD = CompanyFormSchema.safeParse({
      companyName: 'Test',
      companyRegistration: 'REG',
      companyAddress: 'Addr',
      companyTelephone: '555',
      taxRate: 6,
      currency: 'USD',
    });
    const invalid = CompanyFormSchema.safeParse({
      companyName: 'Test',
      companyRegistration: 'REG',
      companyAddress: 'Addr',
      companyTelephone: '555',
      taxRate: 6,
      currency: 'EUR',
    });
    expect(validRM.success).toBe(true);
    expect(validUSD.success).toBe(true);
    expect(invalid.success).toBe(false);
  });
});
