import { COMPANY_ID_PREFIX } from '@/types/common';

// RULE-1: Generate Supplier Identifier — "SLite_" + first word of company name
export function generateSupplierId(companyName: string): string {
  const firstWord = companyName.trim().split(/\s+/)[0] ?? '';
  return firstWord ? `${COMPANY_ID_PREFIX}${firstWord}` : '';
}
