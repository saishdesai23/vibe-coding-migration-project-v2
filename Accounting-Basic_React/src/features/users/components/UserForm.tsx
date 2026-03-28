import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

import { UserFormSchema } from '../types';

import type { UserFormValues, User } from '../types';

interface UserFormProps {
  defaultValues?: User;
  onSubmit: (data: UserFormValues) => void;
  onCancel: () => void;
  isPending?: boolean;
}

const ROLE_OPTIONS = [
  { value: 'admin', label: 'Admin' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
];

// OP-06: Add User
export function UserForm({ defaultValues, onSubmit, onCancel, isPending = false }: UserFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(UserFormSchema),
    defaultValues: defaultValues
      ? {
          username: defaultValues.username,
          role: defaultValues.role,
          password: '',
          confirmPassword: '',
        }
      : { username: '', role: 'viewer', password: '', confirmPassword: '' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      <Input label="Username" error={errors.username?.message} {...register('username')} />
      <Select
        label="Role"
        options={ROLE_OPTIONS}
        error={errors.role?.message}
        {...register('role')}
      />
      <Input
        label="Password"
        type="password"
        error={errors.password?.message}
        {...register('password')}
      />
      <Input
        label="Confirm Password"
        type="password"
        error={errors.confirmPassword?.message}
        {...register('confirmPassword')}
      />

      <div style={{ display: 'flex', gap: 'var(--spacing-3)', justifyContent: 'flex-end' }}>
        <Button variant="secondary" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </form>
  );
}
