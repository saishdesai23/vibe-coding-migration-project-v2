import { useNavigate, useParams } from 'react-router-dom';

import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/feedback/Spinner';
import { ErrorMessage } from '@/components/feedback/ErrorMessage';
import { InventoryForm, useInventoryItem, useUpdateInventory } from '@/features/inventory';
import { ROUTES } from '@/lib/routes';

import type { InventoryFormValues } from '@/features/inventory';

export function Component() {
  const { itemId } = useParams<{ itemId: string }>();
  const navigate = useNavigate();
  const { data: item, isLoading, error } = useInventoryItem(itemId ?? '');
  const updateMutation = useUpdateInventory(itemId ?? '');

  if (isLoading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  if (!item) return <ErrorMessage error={new Error('Item not found')} />;

  const handleSubmit = (data: InventoryFormValues) => {
    updateMutation.mutate(data, {
      // RULE-9: Clear After Save & RULE-10: Parent Grid Refresh
      onSuccess: () => navigate(ROUTES.inventory),
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <h1>Edit Inventory Item</h1>
      <Card>
        <InventoryForm
          defaultValues={item}
          onSubmit={handleSubmit}
          onCancel={() => navigate(ROUTES.inventory)}
          isPending={updateMutation.isPending}
        />
      </Card>
    </div>
  );
}

Component.displayName = 'InventoryEdit';
