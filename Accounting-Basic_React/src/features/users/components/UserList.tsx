import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';

import type { User } from '../types';

interface UserListProps {
  users: User[];
  onEdit: (id: number) => void;
  onDelete: (user: User) => void;
}

export function UserList({ users, onEdit, onDelete }: UserListProps) {
  const columns = [
    { key: 'username', header: 'Username', render: (u: User) => u.username },
    { key: 'role', header: 'Role', render: (u: User) => u.role },
    { key: 'isActive', header: 'Status', render: (u: User) => (u.isActive ? 'Active' : 'Inactive') },
  ];

  return (
    <DataTable
      data={users}
      columns={columns}
      keyExtractor={(u) => String(u.id)}
      emptyMessage="No users found"
      actions={(user) => (
        <div style={{ display: 'flex', gap: 'var(--spacing-2)' }}>
          <Button variant="ghost" size="sm" onClick={() => onEdit(user.id)}>
            Edit
          </Button>
          <Button variant="ghost" size="sm" onClick={() => onDelete(user)}>
            Delete
          </Button>
        </div>
      )}
    />
  );
}
