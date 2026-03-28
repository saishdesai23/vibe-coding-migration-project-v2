import { z } from 'zod';

export const CompanySchema = z.object({
  id: z.string(),
  companyName: z.string(),
  companyRegistration: z.string(),
  companyAddress: z.string(),
  companyTelephone: z.string(),
  taxRate: z.number(),
  currency: z.enum(['RM', 'USD']),
});

/** CompanyFormSchema — enforces INVARIANT-8, INVARIANT-9 */
export const CompanyFormSchema = z.object({
  companyName: z.string().min(1, 'Company name is required'), // INVARIANT-9
  companyRegistration: z.string().min(1, 'Registration is required'),
  companyAddress: z.string().min(1, 'Address is required'),
  companyTelephone: z.string().min(1, 'Telephone is required'),
  taxRate: z.number().min(0).max(100, 'Tax rate must be between 0 and 100'), // DQ-6 fix
  currency: z.enum(['RM', 'USD']),
});

export type CompanyFormValues = z.infer<typeof CompanyFormSchema>;

export type { Company, SaveCompanyRequest } from '@/types/api';

// RULE-3: Generate Company Database Name
export function generateCompanyId(companyName: string): string {
  const firstWord = companyName.trim().split(/\s+/)[0] ?? '';
  return firstWord ? `SLite_${firstWord}` : '';
}
