import { api } from '@/lib/api/client';

import { SupplierSchema, SupplierListSchema } from '../types';

import type { PaginatedResponse } from '@/types/api';
import type {
  Supplier,
  CreateSupplierRequest,
  UpdateSupplierRequest,
  SupplierSearchParams,
} from '../types';

// Covers READ-L5 OP-04, OP-11, OP-12, OP-13, OP-14
export const supplierApi = {
  // OP-04: List suppliers (with OP-12 search)
  list: async (params?: SupplierSearchParams): Promise<PaginatedResponse<Supplier>> => {
    const data = await api.get('/suppliers', { params: params as Record<string, string | number | boolean | undefined> });
    return SupplierListSchema.parse(data);
  },

  // OP-14: Load supplier details
  getById: async (id: string): Promise<Supplier> => {
    const data = await api.get(`/suppliers/${id}`);
    return SupplierSchema.parse(data);
  },

  // OP-11: Create supplier
  create: async (input: CreateSupplierRequest): Promise<Supplier> => {
    const data = await api.post('/suppliers', input);
    return SupplierSchema.parse(data);
  },

  // Update supplier (completing update)
  update: async (id: string, input: UpdateSupplierRequest): Promise<Supplier> => {
    const data = await api.patch(`/suppliers/${id}`, input);
    return SupplierSchema.parse(data);
  },

  // OP-13: Delete supplier
  delete: async (id: string): Promise<void> => {
    await api.delete(`/suppliers/${id}`);
  },
};
