import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import {
  SupplierList,
  SupplierSearch,
  SupplierDeleteDialog,
  useSuppliers,
  useDeleteSupplier,
} from '@/features/suppliers';
import { useDebounce } from '@/hooks/useDebounce';
import { ROUTES } from '@/lib/routes';

import type { Supplier } from '@/features/suppliers';

export function Component() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBy, setFilterBy] = useState('companyName');
  const [deleteTarget, setDeleteTarget] = useState<Supplier | null>(null);

  const debouncedSearch = useDebounce(searchTerm, 300);
  const { data: suppliersResponse } = useSuppliers({
    q: debouncedSearch || undefined,
  });
  const suppliers = suppliersResponse?.data ?? [];

  const deleteMutation = useDeleteSupplier();

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Suppliers</h1>
        <Button onClick={() => navigate(ROUTES.supplierAdd)}>Add Supplier</Button>
      </div>

      <SupplierSearch
        searchTerm={searchTerm}
        filterBy={filterBy}
        onSearchChange={setSearchTerm}
        onFilterChange={setFilterBy}
      />

      <SupplierList
        suppliers={suppliers}
        onEdit={(id) => navigate(ROUTES.supplierEdit(id))}
        onDelete={setDeleteTarget}
      />

      <SupplierDeleteDialog
        supplier={deleteTarget}
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isPending={deleteMutation.isPending}
      />
    </div>
  );
}

Component.displayName = 'Suppliers';
