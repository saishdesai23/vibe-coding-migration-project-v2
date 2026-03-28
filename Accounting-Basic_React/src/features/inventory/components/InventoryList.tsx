import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { PRICE_FORMAT_DECIMALS } from '@/types/common';
import type { InventoryItem } from '../types';

interface InventoryListProps {
  items: InventoryItem[];
  onEdit: (id: string) => void;
  onDelete: (item: InventoryItem) => void;
}

export function InventoryList({ items, onEdit, onDelete }: InventoryListProps) {
  const columns = [
    { key: 'code', header: 'Code', render: (item: InventoryItem) => item.code },
    { key: 'productName', header: 'Product Name', render: (item: InventoryItem) => item.productName },
    {
      key: 'quantity',
      header: 'Quantity',
      render: (item: InventoryItem) => item.quantity.toString(),
    },
    {
      key: 'unitPrice',
      header: 'Unit Price',
      render: (item: InventoryItem) => (item.unitPrice / 100).toFixed(PRICE_FORMAT_DECIMALS),
    },
    {
      key: 'unitTax',
      header: 'Tax',
      render: (item: InventoryItem) => (item.unitTax / 100).toFixed(PRICE_FORMAT_DECIMALS),
    },
  ];

  return (
    <DataTable
      data={items}
      columns={columns}
      keyExtractor={(item) => item.id}
      emptyMessage="No inventory items found"
      actions={(item) => (
        <div style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
          <Button variant="ghost" size="sm" onClick={() => onEdit(item.id)}>
            Edit
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onDelete(item)}>
            Delete
          </Button>
        </div>
      )}
    />
  );
}

