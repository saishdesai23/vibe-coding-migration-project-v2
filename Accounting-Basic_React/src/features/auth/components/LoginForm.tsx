import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { ApiError } from '@/lib/api/errors';

import { useLogin } from '../hooks/useLogin';
import { LoginSchema } from '../types';

import type { LoginFormValues } from '../types';

interface LoginFormProps {
  onSuccess: () => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(LoginSchema),
    defaultValues: { username: '', password: '' },
  });

  const loginMutation = useLogin();

  const onSubmit = (data: LoginFormValues) => {
    loginMutation.mutate(data, { onSuccess });
  };

  return (
    <Card>
      <h2 style={{ marginBottom: 'var(--spacing-6)', fontSize: 'var(--font-size-2xl)', fontWeight: 'var(--font-weight-bold)' }}>
        Sign In
      </h2>
      <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
        <Input label="Username" error={errors.username?.message} {...register('username')} />
        <Input label="Password" type="password" error={errors.password?.message} {...register('password')} />

        {loginMutation.error && (
          <div role="alert" style={{ color: 'var(--color-error)', fontSize: 'var(--font-size-sm)' }}>
            {loginMutation.error instanceof ApiError && loginMutation.error.isAuthError
              ? 'Invalid username or password'
              : 'Login failed. Please try again.'}
          </div>
        )}

        <Button type="submit" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>
    </Card>
  );
}
