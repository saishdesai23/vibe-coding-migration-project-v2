import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { PRICE_FORMAT_DECIMALS } from '@/types/common';

import type { Supplier } from '../types';

interface SupplierListProps {
  suppliers: Supplier[];
  onEdit: (id: string) => void;
  onDelete: (supplier: Supplier) => void;
}

export function SupplierList({ suppliers, onEdit, onDelete }: SupplierListProps) {
  const columns = [
    { key: 'registration', header: 'Registration', render: (s: Supplier) => s.registration },
    { key: 'companyName', header: 'Company Name', render: (s: Supplier) => s.companyName },
    { key: 'companyTelephone', header: 'Telephone', render: (s: Supplier) => s.companyTelephone },
    { key: 'cashFlow', header: 'Cash Flow', render: (s: Supplier) => (s.cashFlow / 100).toFixed(PRICE_FORMAT_DECIMALS) },
  ];

  return (
    <DataTable
      data={suppliers}
      columns={columns}
      keyExtractor={(s) => s.id}
      emptyMessage="No suppliers found"
      actions={(supplier) => (
        <div style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
          <Button variant="ghost" size="sm" onClick={() => onEdit(supplier.id)}>
            Edit
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onDelete(supplier)}>
            Delete
          </Button>
        </div>
      )}
    />
  );
}
