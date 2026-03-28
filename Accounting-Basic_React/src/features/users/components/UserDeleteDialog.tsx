import { ConfirmDialog } from '@/components/ui/ConfirmDialog';

import type { User } from '../types';

interface UserDeleteDialogProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isPending: boolean;
}

// RULE-7: Confirm Before Delete
export function UserDeleteDialog({
  user,
  isOpen,
  onClose,
  onConfirm,
  isPending,
}: UserDeleteDialogProps) {
  return (
    <ConfirmDialog
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Delete User"
      message={`Do you want to delete this user?: ${user?.username ?? ''}`}
      confirmLabel="Delete"
      isPending={isPending}
    />
  );
}
