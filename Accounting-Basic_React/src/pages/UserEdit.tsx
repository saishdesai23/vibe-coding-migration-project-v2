import { useNavigate, useParams } from 'react-router-dom';

import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/feedback/Spinner';
import { ErrorMessage } from '@/components/feedback/ErrorMessage';
import { UserForm, useUser, useUpdateUser } from '@/features/users';
import { ROUTES } from '@/lib/routes';

import type { UserFormValues } from '@/features/users';

export function Component() {
  const { userId } = useParams<{ userId: string }>();
  const numericId = Number(userId);
  const navigate = useNavigate();
  const { data: user, isLoading, error } = useUser(numericId);
  const updateMutation = useUpdateUser(numericId);

  if (isLoading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  if (!user) return <ErrorMessage error={new Error('User not found')} />;

  const handleSubmit = (data: UserFormValues) => {
    updateMutation.mutate(
      { username: data.username, password: data.password, role: data.role },
      { onSuccess: () => navigate(ROUTES.users) },
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <h1>Edit User</h1>
      <Card>
        <UserForm
          defaultValues={user}
          onSubmit={handleSubmit}
          onCancel={() => navigate(ROUTES.users)}
          isPending={updateMutation.isPending}
        />
      </Card>
    </div>
  );
}

Component.displayName = 'UserEdit';
