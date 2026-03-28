import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { Button } from '@/components/ui/Button';
import { UserList, UserDeleteDialog, useUsers, useDeleteUser } from '@/features/users';
import { ROUTES } from '@/lib/routes';

import type { User } from '@/features/users';

export function Component() {
  const navigate = useNavigate();
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const { data: users } = useUsers();

  const deleteMutation = useDeleteUser();

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteMutation.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Users</h1>
        <Button onClick={() => navigate(ROUTES.userAdd)}>Add User</Button>
      </div>

      <UserList
        users={users ?? []}
        onEdit={(id) => navigate(ROUTES.userEdit(String(id)))}
        onDelete={setDeleteTarget}
      />

      <UserDeleteDialog
        user={deleteTarget}
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        isPending={deleteMutation.isPending}
      />
    </div>
  );
}

Component.displayName = 'Users';
