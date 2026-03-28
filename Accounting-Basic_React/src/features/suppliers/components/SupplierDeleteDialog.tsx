import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

import type { Supplier } from '../types';

interface SupplierDeleteDialogProps {
  supplier: Supplier | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}

// RULE-7: Confirm Before Delete
export function SupplierDeleteDialog({
  supplier,
  isOpen,
  onClose,
  onConfirm,
  isPending,
}: SupplierDeleteDialogProps) {
  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete Supplier"
      message={`Do you want to delete this supplier?: ${supplier?.companyName ?? ''}`}
      confirmLabel="Delete"
      isPending={isPending}
    />
  );
}
