import { useNavigate, useParams } from 'react-router-dom';

import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/feedback/Spinner';
import { ErrorMessage } from '@/components/feedback/ErrorMessage';
import { SupplierForm, useSupplier, useUpdateSupplier } from '@/features/suppliers';
import { ROUTES } from '@/lib/routes';

import type { SupplierFormValues } from '@/features/suppliers';

export function Component() {
  const { supplierId } = useParams<{ supplierId: string }>();
  const navigate = useNavigate();
  const { data: supplier, isLoading, error } = useSupplier(supplierId ?? '');
  const updateMutation = useUpdateSupplier(supplierId ?? '');

  if (isLoading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  if (!supplier) return <ErrorMessage error={new Error('Supplier not found')} />;

  const handleSubmit = (data: SupplierFormValues) => {
    updateMutation.mutate(data, {
      onSuccess: () => navigate(ROUTES.suppliers),
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <h1>Edit Supplier</h1>
      <Card>
        <SupplierForm
          defaultValues={supplier}
          onSubmit={handleSubmit}
          onCancel={() => navigate(ROUTES.suppliers)}
          isPending={updateMutation.isPending}
        />
      </Card>
    </div>
  );
}

Component.displayName = 'SupplierEdit';
