import { useNavigate } from 'react-router-dom';

import { Card } from '@/components/ui/Card';
import { InventoryForm, useCreateInventory } from '@/features/inventory';
import { ROUTES } from '@/lib/routes';

import type { InventoryFormValues } from '@/features/inventory';

export function Component() {
  const navigate = useNavigate();
  const createMutation = useCreateInventory();

  const handleSubmit = (data: InventoryFormValues) => {
    createMutation.mutate(data, {
      // RULE-9: Clear After Save & RULE-10: Parent Grid Refresh (via query invalidation)
      onSuccess: () => navigate(ROUTES.inventory),
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <h1>Add Inventory Item</h1>
      <Card>
        <InventoryForm
          onSubmit={handleSubmit}
          onCancel={() => navigate(ROUTES.inventory)}
          isPending={createMutation.isPending}
        />
      </Card>
    </div>
  );
}

Component.displayName = 'InventoryAdd';
