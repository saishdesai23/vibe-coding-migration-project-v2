import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import {
  InventoryList,
  InventorySearch,
  InventoryDeleteDialog,
  useInventoryItems,
  useDeleteInventory,
} from '@/features/inventory';
import { useDebounce } from '@/hooks/useDebounce';
import { ROUTES } from '@/lib/routes';

import type { InventoryItem } from '@/features/inventory';

export function Component() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBy, setFilterBy] = useState<'code' | 'name'>('code');
  const [deleteTarget, setDeleteTarget] = useState<InventoryItem | null>(null);

  const debouncedSearch = useDebounce(searchTerm, 300);
  const { data: itemsResponse } = useInventoryItems({
    q: debouncedSearch || undefined,
    filterBy,
  });
  const items = itemsResponse?.data ?? [];

  const deleteMutation = useDeleteInventory();

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Inventory</h1>
        <Button onClick={() => navigate(ROUTES.inventoryAdd)}>Add Item</Button>
      </div>

      {/* RULE-8: Search by Partial Match */}
      <InventorySearch
        searchTerm={searchTerm}
        filterBy={filterBy}
        onSearchChange={setSearchTerm}
        onFilterChange={setFilterBy}
      />

      <InventoryList
        items={items}
        onEdit={(id) => navigate(ROUTES.inventoryEdit(id))}
        onDelete={setDeleteTarget}
      />

      {/* RULE-7: Confirm Before Delete */}
      <InventoryDeleteDialog
        item={deleteTarget}
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isPending={deleteMutation.isPending}
      />
    </div>
  );
}

Component.displayName = 'Inventory';
