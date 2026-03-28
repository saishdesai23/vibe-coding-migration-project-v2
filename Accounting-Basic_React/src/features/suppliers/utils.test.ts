import { describe, it, expect } from 'vitest';

import { generateSupplierId } from './utils';

// DD Rule: RULE-1 — Generate Supplier Identifier
describe('generateSupplierId', () => {
  // DD Test: UT-27
  it('generates ID with SLite_ prefix and first word of multi-word name', () => {
    expect(generateSupplierId('Global Ltd')).toBe('SLite_Global');
  });

  // DD Test: UT-28
  it('generates ID with SLite_ prefix for single-word name', () => {
    expect(generateSupplierId('Acme')).toBe('SLite_Acme');
  });

  it('returns empty string for empty input', () => {
    expect(generateSupplierId('')).toBe('');
  });

  it('returns empty string for whitespace-only input', () => {
    expect(generateSupplierId('   ')).toBe('');
  });

  it('trims whitespace from input', () => {
    expect(generateSupplierId('  Global Ltd  ')).toBe('SLite_Global');
  });
});
