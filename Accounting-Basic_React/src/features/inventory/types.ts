import { z } from 'zod';

import type { PaginatedResponse } from '@/types/api';
import type { InventoryItem } from '@/types/api';

// ── Zod Schemas ──────────────────────────

/** InventoryItemSchema — runtime validation at API boundary */
export const InventoryItemSchema = z.object({
  id: z.string(),
  code: z.string(),
  productName: z.string(),
  supplierId: z.string(),
  quantity: z.number(),
  unitPrice: z.number(),
  unitTax: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

/** PaginatedInventorySchema — list response validation */
export const InventoryListSchema: z.ZodType<PaginatedResponse<InventoryItem>> = z.object({
  data: z.array(InventoryItemSchema),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
  totalPages: z.number(),
});

/** InventoryFormSchema — form validation (RULE-2, INVARIANT-2, INVARIANT-3) */
export const InventoryFormSchema = z.object({
  code: z.string().min(1, 'Product code is required'), // INVARIANT-2
  productName: z.string().min(1, 'Product name is required'),
  supplierId: z.string().min(1, 'Supplier is required'), // INVARIANT-3
  quantity: z.number().int().min(0, 'Quantity must be 0 or greater'), // DQ-4 fix
  unitPrice: z.number().min(0, 'Unit price must be 0 or greater'), // DQ-1 fix
  unitTax: z.number().min(0, 'Tax must be 0 or greater'), // DQ-2 fix
});

export type InventoryFormValues = z.infer<typeof InventoryFormSchema>;

export type { InventoryItem } from '@/types/api';
export type {
  CreateInventoryRequest,
  UpdateInventoryRequest,
  InventorySearchParams,
} from '@/types/api';
