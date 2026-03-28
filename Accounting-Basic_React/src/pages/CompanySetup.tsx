import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/feedback/Spinner';
import { ErrorMessage } from '@/components/feedback/ErrorMessage';
import { CompanySetupForm, useCompany, useSaveCompany } from '@/features/company';
import { useToast } from '@/components/feedback/Toast';

import type { CompanyFormValues } from '@/features/company';

// RULE-5: First-Run Company Setup
export function Component() {
  const { data: company, isLoading, error } = useCompany();
  const saveMutation = useSaveCompany();
  const { addToast } = useToast();

  const handleSubmit = (data: CompanyFormValues) => {
    saveMutation.mutate(data, {
      onSuccess: () => {
        addToast({ type: 'success', message: 'Company settings saved successfully.' });
      },
    });
  };

  if (isLoading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <h1>Company Setup</h1>
      <Card>
        {company ? (
          <CompanySetupForm
            defaultValues={company}
            onSubmit={handleSubmit}
            isPending={saveMutation.isPending}
          />
        ) : (
          <CompanySetupForm
            onSubmit={handleSubmit}
            isPending={saveMutation.isPending}
          />
        )}
      </Card>
    </div>
  );
}

Component.displayName = 'CompanySetup';
