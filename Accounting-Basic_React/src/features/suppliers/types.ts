import { z } from 'zod';

import type { PaginatedResponse } from '@/types/api';
import type { Supplier } from '@/types/api';

export const SupplierSchema = z.object({
  id: z.string(),
  registration: z.string(),
  companyName: z.string(),
  companyAddress: z.string(),
  companyTelephone: z.string(),
  cashFlow: z.number(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const SupplierListSchema: z.ZodType<PaginatedResponse<Supplier>> = z.object({
  data: z.array(SupplierSchema),
  total: z.number(),
  page: z.number(),
  pageSize: z.number(),
  totalPages: z.number(),
});

/** SupplierFormSchema — enforces INVARIANT-4, INVARIANT-5 */
export const SupplierFormSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'), // INVARIANT-5
  registration: z.string().min(1, 'Registration is required'),
  companyAddress: z.string().min(1, 'Address is required'),
  companyTelephone: z.string().min(1, 'Telephone is required'),
  cashFlow: z.number().min(0, 'Cash flow must be 0 or greater'), // DQ-3 fix
});

export type SupplierFormValues = z.infer<typeof SupplierFormSchema>;

export type { Supplier } from '@/types/api';
export type {
  CreateSupplierRequest,
  UpdateSupplierRequest,
  SupplierSearchParams,
} from '@/types/api';
