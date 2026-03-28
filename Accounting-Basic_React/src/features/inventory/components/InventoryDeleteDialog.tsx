import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

import type { InventoryItem } from '../types';

interface InventoryDeleteDialogProps {
  item: InventoryItem | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}

// RULE-7: Confirm Before Delete
export function InventoryDeleteDialog({
  item,
  isOpen,
  onClose,
  onConfirm,
  isPending,
}: InventoryDeleteDialogProps) {
  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete Inventory Item"
      message={`Do you want to delete this item?: ${item?.productName ?? ''}`}
      confirmLabel="Delete"
      isPending={isPending}
    />
  );
}
