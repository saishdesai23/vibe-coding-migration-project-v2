import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ROUTES } from '@/lib/routes';

export function QuickActions() {
  const navigate = useNavigate();

  return (
    <Card>
      <h3 style={{ marginBottom: 'var(--spacing-4)', fontSize: 'var(--font-size-lg)', fontWeight: 'var(--font-weight-semibold)' }}>
        Quick Actions
      </h3>
      <div style={{ display: 'flex', gap: 'var(--spacing-3)', flexWrap: 'wrap' }}>
        <Button variant="secondary" onClick={() => navigate(ROUTES.inventoryAdd)}>
          Add Item
        </Button>
        <Button variant="secondary" onClick={() => navigate(ROUTES.supplierAdd)}>
          Add Supplier
        </Button>
        <Button variant="secondary" onClick={() => navigate(ROUTES.companySetup)}>
          Company Details
        </Button>
      </div>
    </Card>
  );
}
