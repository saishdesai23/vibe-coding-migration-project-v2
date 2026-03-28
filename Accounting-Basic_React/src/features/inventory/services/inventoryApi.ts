import { api } from '@/lib/api/client';

import { InventoryItemSchema, InventoryListSchema } from '../types';

import type { PaginatedResponse } from '@/types/api';
import type {
  InventoryItem,
  CreateInventoryRequest,
  UpdateInventoryRequest,
  InventorySearchParams,
} from '../types';

// Covers READ-L5 OP-03, OP-07, OP-08, OP-09, OP-10
export const inventoryApi = {
  // OP-03: List inventory items (with OP-08, OP-09 search)
  list: async (params?: InventorySearchParams): Promise<PaginatedResponse<InventoryItem>> => {
    const data = await api.get('/inventory', { params: params as Record<string, string | number | boolean | undefined> });
    return InventoryListSchema.parse(data);
  },

  // Detail view
  getById: async (id: string): Promise<InventoryItem> => {
    const data = await api.get(`/inventory/${id}`);
    return InventoryItemSchema.parse(data);
  },

  // OP-07: Create inventory item
  create: async (input: CreateInventoryRequest): Promise<InventoryItem> => {
    const data = await api.post('/inventory', input);
    return InventoryItemSchema.parse(data);
  },

  // Update inventory item (completing update)
  update: async (id: string, input: UpdateInventoryRequest): Promise<InventoryItem> => {
    const data = await api.patch(`/inventory/${id}`, input);
    return InventoryItemSchema.parse(data);
  },

  // OP-10: Delete inventory item
  delete: async (id: string): Promise<void> => {
    await api.delete(`/inventory/${id}`);
  },
};
