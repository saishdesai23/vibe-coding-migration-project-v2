import { describe, it, expect } from 'vitest';

import { InventoryFormSchema, InventoryItemSchema, InventoryListSchema } from './types';

describe('InventoryItemSchema (API response)', () => {
  it('accepts valid inventory item', () => {
    const item = {
      id: '1', code: 'WID-001', productName: 'Widget', supplierId: '1',
      quantity: 100, unitPrice: 1500, unitTax: 150,
      createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z',
    };
    expect(InventoryItemSchema.parse(item)).toEqual(item);
  });

  it('rejects missing required fields', () => {
    expect(() => InventoryItemSchema.parse({ id: '1' })).toThrow();
  });
});

describe('InventoryListSchema (paginated response)', () => {
  it('accepts valid paginated response', () => {
    const response = {
      data: [{ id: '1', code: 'W', productName: 'W', supplierId: '1', quantity: 1, unitPrice: 1, unitTax: 0, createdAt: '', updatedAt: '' }],
      total: 1, page: 1, pageSize: 20, totalPages: 1,
    };
    expect(InventoryListSchema.parse(response)).toEqual(response);
  });
});

// DD Rule: RULE-2 (form validation), INVARIANT-2, INVARIANT-3
describe('InventoryFormSchema (form validation)', () => {
  const validData = {
    code: 'WID-001', productName: 'Widget', supplierId: 'SLite_Acme',
    quantity: 100, unitPrice: 25.50, unitTax: 1.53,
  };

  it('accepts valid form data', () => {
    expect(InventoryFormSchema.parse(validData)).toEqual(validData);
  });

  // DD Test: UT-3 (validates required fields)
  it('rejects empty product code', () => {
    const result = InventoryFormSchema.safeParse({ ...validData, code: '' });
    expect(result.success).toBe(false);
  });

  it('rejects empty product name', () => {
    const result = InventoryFormSchema.safeParse({ ...validData, productName: '' });
    expect(result.success).toBe(false);
  });

  it('rejects empty supplier', () => {
    const result = InventoryFormSchema.safeParse({ ...validData, supplierId: '' });
    expect(result.success).toBe(false);
  });

  // DD Test: UT-4
  it('rejects negative quantity', () => {
    const result = InventoryFormSchema.safeParse({ ...validData, quantity: -5 });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toContain('0 or greater');
    }
  });

  it('rejects negative unit price', () => {
    const result = InventoryFormSchema.safeParse({ ...validData, unitPrice: -1 });
    expect(result.success).toBe(false);
  });

  it('accepts zero quantity', () => {
    const result = InventoryFormSchema.safeParse({ ...validData, quantity: 0 });
    expect(result.success).toBe(true);
  });

  it('rejects non-integer quantity', () => {
    const result = InventoryFormSchema.safeParse({ ...validData, quantity: 1.5 });
    expect(result.success).toBe(false);
  });
});
