import { describe, it, expect } from 'vitest';

import { generateItemId } from './utils';

// DD Rule: RULE-2 — Generate Inventory Item Identifier
describe('generateItemId', () => {
  // DD Test: UT-29
  it('generates ID from first word of supplier and product name', () => {
    expect(generateItemId('Widget Pro', 'Acme Corp')).toBe('Acme_Widget');
  });

  it('handles single-word names', () => {
    expect(generateItemId('Gadget', 'Parts')).toBe('Parts_Gadget');
  });

  // DD Test: UT-30
  it('returns empty string when product name is empty', () => {
    expect(generateItemId('', 'Acme')).toBe('');
  });

  it('returns empty string when supplier name is empty', () => {
    expect(generateItemId('Widget', '')).toBe('');
  });

  it('returns empty string when both are empty', () => {
    expect(generateItemId('', '')).toBe('');
  });

  it('trims whitespace from inputs', () => {
    expect(generateItemId('  Widget  ', '  Acme  ')).toBe('Acme_Widget');
  });
});
