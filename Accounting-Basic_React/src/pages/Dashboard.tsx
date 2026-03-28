import { Spinner } from '@/components/feedback/Spinner';
import { CompanyInfo, QuickActions } from '@/features/dashboard';
import { useCompanyInfo } from '@/features/dashboard/hooks/useCompanyInfo';

export function Component() {
  const { data: company, isLoading } = useCompanyInfo();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-6)' }}>
      <h1>Dashboard</h1>
      {isLoading ? <Spinner /> : company ? <CompanyInfo company={company} /> : null}
      <QuickActions />
    </div>
  );
}

Component.displayName = 'Dashboard';
