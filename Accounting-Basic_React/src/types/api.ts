import type { UserRole, Currency } from './common';

// ── Entity Types ──────────────────────────

export interface InventoryItem {
  id: string;
  code: string;
  productName: string;
  supplierId: string;
  quantity: number;
  unitPrice: number;
  unitTax: number;
  createdAt: string;
  updatedAt: string;
}

export interface Supplier {
  id: string;
  registration: string;
  companyName: string;
  companyAddress: string;
  companyTelephone: string;
  cashFlow: number;
  createdAt: string;
  updatedAt: string;
}

export interface Sale {
  id: number;
  date: string;
  inventoryItemId: string;
  quantitySold: number;
  unitPriceAtSale: number;
  totalAmount: number;
  status: 'draft' | 'complete' | 'cancelled';
}

export interface Company {
  id: string;
  companyName: string;
  companyRegistration: string;
  companyAddress: string;
  companyTelephone: string;
  taxRate: number;
  currency: Currency;
}

export interface Employee {
  id: string;
  contactNumber: string;
  address: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: number;
  username: string;
  role: UserRole;
  isActive: boolean;
  lastLoginAt?: string | undefined;
  createdAt: string;
  updatedAt: string;
}

// ── Request DTOs ──────────────────────────

export interface CreateInventoryRequest {
  code: string;
  productName: string;
  supplierId: string;
  quantity: number;
  unitPrice: number;
  unitTax: number;
}

export interface UpdateInventoryRequest {
  code?: string;
  productName?: string;
  supplierId?: string;
  quantity?: number;
  unitPrice?: number;
  unitTax?: number;
}

export interface InventorySearchParams {
  q?: string | undefined;
  filterBy?: 'code' | 'name' | undefined;
  page?: number | undefined;
  pageSize?: number | undefined;
}

export interface CreateSupplierRequest {
  companyName: string;
  registration: string;
  companyAddress: string;
  companyTelephone: string;
  cashFlow: number;
}

export interface UpdateSupplierRequest {
  companyName?: string;
  registration?: string;
  companyAddress?: string;
  companyTelephone?: string;
  cashFlow?: number;
}

export interface SupplierSearchParams {
  q?: string | undefined;
  page?: number | undefined;
  pageSize?: number | undefined;
}

export interface SaveCompanyRequest {
  companyName: string;
  companyRegistration: string;
  companyAddress: string;
  companyTelephone: string;
  taxRate: number;
  currency: Currency;
}

export interface CreateUserRequest {
  username: string;
  password: string;
  role: UserRole;
}

export interface UpdateUserRequest {
  username?: string;
  password?: string;
  role?: UserRole;
  isActive?: boolean;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
}

// ── Generic Response Wrappers ──────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiErrorResponse {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}
