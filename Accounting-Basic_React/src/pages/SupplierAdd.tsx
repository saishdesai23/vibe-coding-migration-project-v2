import { useNavigate } from 'react-router-dom';

import { Card } from '@/components/ui/Card';
import { SupplierForm, useCreateSupplier } from '@/features/suppliers';
import { ROUTES } from '@/lib/routes';

import type { SupplierFormValues } from '@/features/suppliers';

export function Component() {
  const navigate = useNavigate();
  const createMutation = useCreateSupplier();

  const handleSubmit = (data: SupplierFormValues) => {
    createMutation.mutate(data, {
      onSuccess: () => navigate(ROUTES.suppliers),
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <h1>Add Supplier</h1>
      <Card>
        <SupplierForm
          onSubmit={handleSubmit}
          onCancel={() => navigate(ROUTES.suppliers)}
          isPending={createMutation.isPending}
        />
      </Card>
    </div>
  );
}

Component.displayName = 'SupplierAdd';
