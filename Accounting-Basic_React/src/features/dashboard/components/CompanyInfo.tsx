import { Card } from '@/components/ui/Card';

import type { Company } from '@/types/api';

interface CompanyInfoProps {
  company: Company;
}

export function CompanyInfo({ company }: CompanyInfoProps) {
  return (
    <Card>
      <h3 style={{ marginBottom: 'var(--spacing-4)', fontSize: 'var(--font-size-lg)', fontWeight: 'var(--font-weight-semibold)' }}>
        Company Information
      </h3>
      <dl style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 'var(--spacing-2) var(--spacing-4)' }}>
        <dt style={{ fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>Name</dt>
        <dd>{company.companyName}</dd>
        <dt style={{ fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>Registration</dt>
        <dd>{company.companyRegistration}</dd>
        <dt style={{ fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>Tax Rate</dt>
        <dd>{company.taxRate}%</dd>
        <dt style={{ fontWeight: 'var(--font-weight-medium)', color: 'var(--color-text-secondary)', fontSize: 'var(--font-size-sm)' }}>Currency</dt>
        <dd>{company.currency}</dd>
      </dl>
    </Card>
  );
}
