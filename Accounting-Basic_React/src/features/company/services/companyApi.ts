import { api } from '@/lib/api/client';

import { CompanySchema } from '../types';

import type { Company, SaveCompanyRequest } from '../types';

// Covers READ-L5 OP-02, OP-05
export const companyApi = {
  // OP-02: Load company info
  get: async (): Promise<Company | null> => {
    try {
      const data = await api.get('/company');
      return CompanySchema.parse(data);
    } catch {
      return null;
    }
  },

  // OP-05: Save company details
  save: async (input: SaveCompanyRequest): Promise<Company> => {
    const data = await api.post('/company', input);
    return CompanySchema.parse(data);
  },
};
