// Mock data factories — one factory per entity with overrides
// Per Rules-coding-standards/testing.md and DD Section 8.4

import type { InventoryItem, Supplier, Company, User, Sale, Employee } from '@/types/api';

export function createMockInventoryItem(overrides?: Partial<InventoryItem>): InventoryItem {
  return {
    id: 'Acme_Widget',
    code: 'WID-001',
    productName: 'Widget',
    supplierId: 'SLite_Acme',
    quantity: 100,
    unitPrice: 2550,
    unitTax: 153,
    createdAt: '2026-01-15T08:00:00Z',
    updatedAt: '2026-01-15T08:00:00Z',
    ...overrides,
  };
}

export function createMockSupplier(overrides?: Partial<Supplier>): Supplier {
  return {
    id: 'SLite_Acme',
    registration: 'ACM-001',
    companyName: 'Acme Corp',
    companyAddress: '123 Main St',
    companyTelephone: '555-0100',
    cashFlow: 1000000,
    createdAt: '2026-01-10T08:00:00Z',
    updatedAt: '2026-01-10T08:00:00Z',
    ...overrides,
  };
}

export function createMockCompany(overrides?: Partial<Company>): Company {
  return {
    id: 'SLite_Test',
    companyName: 'Test Corp',
    companyRegistration: 'REG-001',
    companyAddress: '456 Oak Ave',
    companyTelephone: '555-0200',
    taxRate: 6,
    currency: 'RM',
    ...overrides,
  };
}

export function createMockUser(overrides?: Partial<User>): User {
  return {
    id: 1,
    username: 'admin',
    role: 'admin',
    isActive: true,
    lastLoginAt: '2026-03-27T10:00:00Z',
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-03-27T10:00:00Z',
    ...overrides,
  };
}

export function createMockEmployee(overrides?: Partial<Employee>): Employee {
  return {
    id: 'admin',
    contactNumber: '555-0001',
    address: '789 Elm Rd',
    role: 'admin',
    isActive: true,
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

export function createMockSale(overrides?: Partial<Sale>): Sale {
  return {
    id: 1,
    date: '2026-03-27T14:30:00Z',
    inventoryItemId: 'Acme_Widget',
    quantitySold: 5,
    unitPriceAtSale: 2550,
    totalAmount: 12750,
    status: 'complete',
    ...overrides,
  };
}
