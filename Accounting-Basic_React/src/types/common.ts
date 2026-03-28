export type UserRole = 'admin' | 'editor' | 'viewer';

export type Currency = 'RM' | 'USD';

export type SaleStatus = 'draft' | 'complete' | 'cancelled';

export type InventoryFilterType = 'code' | 'name' | 'none';

export const COMPANY_ID_PREFIX = 'SLite_' as const;
export const ITEM_ID_SEPARATOR = '_' as const;
export const PRICE_FORMAT_DECIMALS = 2 as const;

export const CURRENCIES: readonly Currency[] = ['RM', 'USD'] as const;
