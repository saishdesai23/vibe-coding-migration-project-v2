import { useNavigate } from 'react-router-dom';

import { Card } from '@/components/ui/Card';
import { UserForm, useCreateUser } from '@/features/users';
import { ROUTES } from '@/lib/routes';

import type { UserFormValues } from '@/features/users';

export function Component() {
  const navigate = useNavigate();
  const createMutation = useCreateUser();

  const handleSubmit = (data: UserFormValues) => {
    createMutation.mutate(
      { username: data.username, password: data.password, role: data.role },
      { onSuccess: () => navigate(ROUTES.users) },
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <h1>Add User</h1>
      <Card>
        <UserForm
          onSubmit={handleSubmit}
          onCancel={() => navigate(ROUTES.users)}
          isPending={createMutation.isPending}
        />
      </Card>
    </div>
  );
}

Component.displayName = 'UserAdd';
