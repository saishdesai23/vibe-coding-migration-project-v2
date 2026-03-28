import { useCompany } from '@/features/company/hooks/useCompany';

export function useCompanyInfo() {
  return useCompany();
}
