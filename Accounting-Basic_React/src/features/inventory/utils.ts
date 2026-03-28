import { ITEM_ID_SEPARATOR } from '@/types/common';

// RULE-2: Generate Inventory Item Identifier — supplierPrefix + "_" + productPrefix
export function generateItemId(productName: string, supplierName: string): string {
  const supplierPrefix = supplierName.trim().split(/\s+/)[0] ?? '';
  const productPrefix = productName.trim().split(/\s+/)[0] ?? '';
  if (!supplierPrefix || !productPrefix) return '';
  return `${supplierPrefix}${ITEM_ID_SEPARATOR}${productPrefix}`;
}
